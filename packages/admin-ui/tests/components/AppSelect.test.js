import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { nextTick } from 'vue';
import AppSelect from '../../src/components/AppSelect.vue';

const defaultOptions = [
    { value: 'opt1', label: 'Option 1' },
    { value: 'opt2', label: 'Option 2' },
    { value: 'opt3', label: 'Option 3' },
];

// Helper to find the teleported listbox in document.body
const findListbox = () => document.querySelector('ul[role="listbox"]');
const findAllOptions = () => document.querySelectorAll('li[role="option"]');
const findPopover = () => document.querySelector('.app-select-popover');
const findSearch = () => document.querySelector('.app-select-search');
const TRIGGER_SELECTOR = '[aria-haspopup="listbox"]';
const typeIntoSearch = async (text) => {
    const search = findSearch();
    search.value = text;
    search.dispatchEvent(new Event('input'));
    await nextTick();
};

describe('AppSelect', () => {
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('renders with required options prop', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').exists()).toBe(true);
    });

    it('renders placeholder when no value selected', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                placeholder: 'Choose one...',
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').text()).toContain('Choose one...');
    });

    it('renders default placeholder when not provided', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').text()).toContain('Select an option');
    });

    it('renders selected option label', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                modelValue: 'opt2',
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').text()).toContain('Option 2');
    });

    it('renders label when provided', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                label: 'Country',
            },
            attachTo: document.body,
        });

        expect(wrapper.find('label').text()).toBe('Country');
    });

    it('renders label with required indicator', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                label: 'Country',
                required: true,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('label').text()).toContain('Country');
        expect(wrapper.find('label span').text()).toBe('*');
    });

    it('opens dropdown on click', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').attributes('aria-expanded')).toBe(
            'false',
        );

        await wrapper.find('button').trigger('click');
        await nextTick();

        expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');
    });

    it('renders all options in dropdown', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        const options = findAllOptions();
        expect(options.length).toBe(3);
        expect(options[0].textContent).toContain('Option 1');
        expect(options[1].textContent).toContain('Option 2');
        expect(options[2].textContent).toContain('Option 3');
    });

    it('emits update:modelValue when option is selected', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                modelValue: '',
                'onUpdate:modelValue': (e) =>
                    wrapper.setProps({ modelValue: e }),
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        const options = findAllOptions();
        options[1].click();
        await nextTick();

        expect(wrapper.emitted('update:modelValue')).toBeTruthy();
        expect(wrapper.emitted('update:modelValue')[0]).toEqual(['opt2']);
    });

    it('closes dropdown after selection', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();
        expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');

        const options = findAllOptions();
        options[0].click();
        await nextTick();
        expect(wrapper.find('button').attributes('aria-expanded')).toBe(
            'false',
        );
    });

    it('displays error message when provided', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                error: 'Please select an option',
            },
            attachTo: document.body,
        });

        const helperText = wrapper.find('p');
        expect(helperText.exists()).toBe(true);
        expect(helperText.text()).toBe('Please select an option');
    });

    it('displays hint when provided and no error', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                hint: 'Select your preferred option',
            },
            attachTo: document.body,
        });

        const helperText = wrapper.find('p');
        expect(helperText.exists()).toBe(true);
        expect(helperText.text()).toBe('Select your preferred option');
    });

    it('disables button when disabled prop is true', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                disabled: true,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').element.disabled).toBe(true);
    });

    it('does not open dropdown when disabled', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                disabled: true,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        expect(findPopover().style.display).toBe('none');
    });

    it('renders disabled options with correct styling', async () => {
        const optionsWithDisabled = [
            { value: 'opt1', label: 'Option 1' },
            { value: 'opt2', label: 'Option 2', disabled: true },
            { value: 'opt3', label: 'Option 3' },
        ];

        const wrapper = mount(AppSelect, {
            props: {
                options: optionsWithDisabled,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        const options = findAllOptions();
        expect(options[1].getAttribute('aria-disabled')).toBe('true');
    });

    it('does not select disabled options', async () => {
        const optionsWithDisabled = [
            { value: 'opt1', label: 'Option 1' },
            { value: 'opt2', label: 'Option 2', disabled: true },
            { value: 'opt3', label: 'Option 3' },
        ];

        const wrapper = mount(AppSelect, {
            props: {
                options: optionsWithDisabled,
                modelValue: '',
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        const options = findAllOptions();
        options[1].click();
        await nextTick();

        expect(wrapper.emitted('update:modelValue')).toBeFalsy();
    });

    it('shows checkmark on selected option', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                modelValue: 'opt2',
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        const options = findAllOptions();
        expect(options[1].querySelector('svg')).not.toBeNull();
    });

    it('sets aria-expanded correctly', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').attributes('aria-expanded')).toBe(
            'false',
        );

        await wrapper.find('button').trigger('click');

        expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');
    });

    it('has correct aria-haspopup attribute', () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        expect(wrapper.find('button').attributes('aria-haspopup')).toBe(
            'listbox',
        );
    });

    it('opens dropdown on Enter key', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('keydown', { key: 'Enter' });
        await nextTick();

        const listbox = findListbox();
        expect(listbox.style.display).not.toBe('none');
    });

    it('opens dropdown on Space key', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('keydown', { key: ' ' });
        await nextTick();

        const listbox = findListbox();
        expect(listbox.style.display).not.toBe('none');
    });

    it('closes dropdown on Escape key', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();
        expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');

        await wrapper.find('button').trigger('keydown', { key: 'Escape' });
        await nextTick();

        expect(wrapper.find('button').attributes('aria-expanded')).toBe(
            'false',
        );
    });

    it('opens dropdown on ArrowDown key', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('keydown', { key: 'ArrowDown' });
        await nextTick();

        const listbox = findListbox();
        expect(listbox.style.display).not.toBe('none');
    });

    it('applies fixed positioning to dropdown when open', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        expect(findPopover().style.position).toBe('fixed');
    });

    it('sets dropdown width to match trigger button width', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        // In jsdom getBoundingClientRect returns 0s, so width should be '0px'
        expect(findPopover().style.width).toMatch(/^\d+px$/);
    });

    it('sets dropdown top position below trigger button', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        expect(findPopover().style.top).toMatch(/^\d+px$/);
    });

    it('closes dropdown on window scroll', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();
        expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');

        window.dispatchEvent(new Event('scroll'));
        await nextTick();

        expect(wrapper.find('button').attributes('aria-expanded')).toBe(
            'false',
        );
    });

    it('closes dropdown on window resize', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();
        expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');

        window.dispatchEvent(new Event('resize'));
        await nextTick();

        expect(wrapper.find('button').attributes('aria-expanded')).toBe(
            'false',
        );
    });

    it('removes scroll and resize listeners after closing', async () => {
        const removeSpy = vi.spyOn(window, 'removeEventListener');
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        await wrapper.find('button').trigger('click');
        await nextTick();

        expect(removeSpy).toHaveBeenCalledWith(
            'scroll',
            expect.any(Function),
            true,
        );
        expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));

        removeSpy.mockRestore();
    });

    it('scrolls selected option to top when dropdown opens', async () => {
        const manyOptions = Array.from({ length: 20 }, (_, i) => ({
            value: `opt${i + 1}`,
            label: `Option ${i + 1}`,
        }));

        const wrapper = mount(AppSelect, {
            props: {
                options: manyOptions,
                modelValue: 'opt15',
            },
            attachTo: document.body,
        });

        // Mock scrollIntoView on all option elements before opening
        const scrollIntoViewMock = vi.fn();
        const allOptions = findAllOptions();
        allOptions.forEach((opt) => {
            opt.scrollIntoView = scrollIntoViewMock;
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        // scrollIntoView should be called with block: 'start' on the selected option (index 14)
        expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: 'start' });
    });

    it('removes scroll and resize listeners on unmount', async () => {
        const removeSpy = vi.spyOn(window, 'removeEventListener');
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
            },
            attachTo: document.body,
        });

        await wrapper.find('button').trigger('click');
        await nextTick();

        wrapper.unmount();

        expect(removeSpy).toHaveBeenCalledWith(
            'scroll',
            expect.any(Function),
            true,
        );
        expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));

        removeSpy.mockRestore();
    });

    const contactOptions = [
        { value: 1, label: 'Mei Tanaka', phone: '+81 90 5550 1234' },
        { value: 2, label: 'Ethan Foster', phone: '+1 202 555 0147' },
        { value: 3, label: 'Elena Rodriguez', phone: '+34 612 555 048' },
    ];

    const mountOpen = async (props, slots = {}) => {
        const wrapper = mount(AppSelect, {
            props,
            slots,
            attachTo: document.body,
        });
        await wrapper.find(TRIGGER_SELECTOR).trigger('click');
        await nextTick();
        return wrapper;
    };

    it('draws the field variant as a bordered button with a chevron', () => {
        const wrapper = mount(AppSelect, {
            props: { options: defaultOptions },
        });

        const trigger = wrapper.find(TRIGGER_SELECTOR);
        expect(trigger.element.tagName).toBe('BUTTON');
        expect(trigger.classes()).toContain('border');
        expect(trigger.find('svg').exists()).toBe(true);
    });

    it('draws the inline variant without a border or a chevron', () => {
        const wrapper = mount(AppSelect, {
            props: { options: defaultOptions, variant: 'inline' },
        });

        const trigger = wrapper.find(TRIGGER_SELECTOR);
        expect(trigger.classes()).not.toContain('border');
        expect(trigger.find('svg').exists()).toBe(false);
    });

    it('makes the inline trigger a focusable element that is not a button', () => {
        const wrapper = mount(AppSelect, {
            props: { options: defaultOptions, variant: 'inline' },
        });

        const trigger = wrapper.find(TRIGGER_SELECTOR);
        expect(trigger.element.tagName).toBe('DIV');
        expect(trigger.attributes('role')).toBe('button');
        expect(trigger.attributes('tabindex')).toBe('0');
    });

    it('selects an option in the inline variant', async () => {
        const wrapper = await mountOpen({
            options: defaultOptions,
            variant: 'inline',
        });

        findAllOptions()[2].click();

        expect(wrapper.emitted('update:modelValue')[0]).toEqual(['opt3']);
    });

    it('does not open a disabled inline select', async () => {
        const wrapper = await mountOpen({
            options: defaultOptions,
            variant: 'inline',
            disabled: true,
        });

        const trigger = wrapper.find(TRIGGER_SELECTOR);
        expect(trigger.attributes('aria-expanded')).toBe('false');
        expect(trigger.attributes('aria-disabled')).toBe('true');
        expect(trigger.attributes('tabindex')).toBe('-1');
    });

    it('does not open when a link inside the trigger is clicked', async () => {
        const wrapper = mount(AppSelect, {
            props: {
                options: defaultOptions,
                modelValue: 'opt1',
                variant: 'inline',
            },
            slots: { value: '<a href="#contact">Mei Tanaka</a>' },
            attachTo: document.body,
        });

        await wrapper.find('a').trigger('click');

        expect(wrapper.find(TRIGGER_SELECTOR).attributes('aria-expanded')).toBe(
            'false',
        );
    });

    it('renders the icon in front of the value', () => {
        const wrapper = mount(AppSelect, {
            props: { options: defaultOptions, icon: 'bell' },
        });

        const trigger = wrapper.find(TRIGGER_SELECTOR);
        expect(trigger.element.firstElementChild.tagName).toBe('svg');
    });

    it('renders each option through the option slot', async () => {
        await mountOpen(
            { options: contactOptions, modelValue: 2 },
            {
                option: `<template #option="{ option, selected }">
                    <span class="custom-option">{{ option.label }} | {{ option.phone }} | {{ selected }}</span>
                </template>`,
            },
        );

        const rendered = [...document.querySelectorAll('.custom-option')].map(
            (el) => el.textContent,
        );
        expect(rendered).toEqual([
            'Mei Tanaka | +81 90 5550 1234 | false',
            'Ethan Foster | +1 202 555 0147 | true',
            'Elena Rodriguez | +34 612 555 048 | false',
        ]);
    });

    it('keeps the check mark on the selected option beside the option slot', async () => {
        await mountOpen(
            { options: contactOptions, modelValue: 2 },
            { option: '<span class="custom-option">custom</span>' },
        );

        const options = findAllOptions();
        expect(options[1].querySelector('.app-select-check')).not.toBeNull();
        expect(options[0].querySelector('.app-select-check')).toBeNull();
    });

    it('renders the trigger through the value slot', () => {
        const wrapper = mount(AppSelect, {
            props: { options: contactOptions, modelValue: 2 },
            slots: {
                value: `<template #value="{ selected: [contact] }">
                    <span class="custom-value">{{ contact.label }} ({{ contact.phone }})</span>
                </template>`,
            },
        });

        expect(wrapper.find('.custom-value').text()).toBe(
            'Ethan Foster (+1 202 555 0147)',
        );
    });

    it('shows the placeholder, not the value slot, while nothing is selected', () => {
        const wrapper = mount(AppSelect, {
            props: { options: contactOptions, placeholder: 'Add a client' },
            slots: { value: '<span class="custom-value">custom</span>' },
        });

        expect(wrapper.find('.custom-value').exists()).toBe(false);
        expect(wrapper.find('.app-select-placeholder').text()).toBe(
            'Add a client',
        );
    });

    it('renders the value slot for a value that is not among the options', () => {
        const wrapper = mount(AppSelect, {
            props: { options: [], modelValue: [7], multiple: true },
            slots: {
                value: `<template #value="{ values }">
                    <span class="custom-value">{{ values.length }} selected</span>
                </template>`,
            },
        });

        expect(wrapper.find('.custom-value').text()).toBe('1 selected');
    });

    it('adds an option to the value when multiple', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            modelValue: [1],
            multiple: true,
        });

        findAllOptions()[2].click();

        expect(wrapper.emitted('update:modelValue')[0]).toEqual([[1, 3]]);
    });

    it('removes a selected option from the value when multiple', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            modelValue: [1, 3],
            multiple: true,
        });

        findAllOptions()[0].click();

        expect(wrapper.emitted('update:modelValue')[0]).toEqual([[3]]);
    });

    it('stays open after a pick when multiple', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            modelValue: [],
            multiple: true,
        });

        findAllOptions()[0].click();
        await nextTick();

        expect(wrapper.find(TRIGGER_SELECTOR).attributes('aria-expanded')).toBe(
            'true',
        );
        expect(findListbox().getAttribute('aria-multiselectable')).toBe('true');
    });

    it('checks every selected option and joins their labels when multiple', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            modelValue: [1, 3],
            multiple: true,
        });

        const checked = [...findAllOptions()].map(
            (option) => option.querySelector('.app-select-check') !== null,
        );
        expect(checked).toEqual([true, false, true]);
        expect(wrapper.find('.app-select-value').text()).toBe(
            'Mei Tanaka, Elena Rodriguez',
        );
    });

    it('reads the bare multiple attribute as true', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            modelValue: [1],
            multiple: '',
        });

        findAllOptions()[1].click();

        expect(wrapper.emitted('update:modelValue')[0]).toEqual([[1, 2]]);
    });

    it('has no search input unless searchable', async () => {
        await mountOpen({ options: contactOptions });

        expect(findSearch()).toBeNull();
    });

    it('focuses the search input when a searchable select opens', async () => {
        await mountOpen({
            options: contactOptions,
            searchable: true,
            searchPlaceholder: 'Add or remove a client…',
        });
        await nextTick();

        expect(document.activeElement).toBe(findSearch());
        expect(findSearch().placeholder).toBe('Add or remove a client…');
    });

    it('filters the options by label and emits search', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            searchable: true,
        });

        await typeIntoSearch('el');

        const labels = [...findAllOptions()].map((option) =>
            option.textContent.trim(),
        );
        expect(labels).toEqual(['Elena Rodriguez']);
        expect(wrapper.emitted('search')[0]).toEqual(['el']);
    });

    it('leaves the options unfiltered with remoteSearch', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            searchable: true,
            remoteSearch: true,
        });

        await typeIntoSearch('555');

        expect(findAllOptions().length).toBe(3);
        expect(wrapper.emitted('search')[0]).toEqual(['555']);
    });

    it('shows the empty slot with the query when nothing matches', async () => {
        await mountOpen(
            { options: contactOptions, searchable: true },
            {
                empty: `<template #empty="{ query }">
                    <span class="custom-empty">Add contact "{{ query }}"</span>
                </template>`,
            },
        );

        await typeIntoSearch('zzz');

        expect(document.querySelector('.custom-empty').textContent).toBe(
            'Add contact "zzz"',
        );
    });

    it('selects the first match with Enter from the search input', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            searchable: true,
        });

        await typeIntoSearch('ethan');
        findSearch().dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Enter' }),
        );

        expect(wrapper.emitted('update:modelValue')[0]).toEqual([2]);
    });

    it('clears the query when it closes', async () => {
        const wrapper = await mountOpen({
            options: contactOptions,
            searchable: true,
        });

        await typeIntoSearch('ethan');
        findSearch().dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape' }),
        );
        await nextTick();

        expect(findSearch().value).toBe('');
        expect(wrapper.emitted('search')).toEqual([['ethan'], ['']]);
    });
});
