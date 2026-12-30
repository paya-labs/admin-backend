import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { nextTick } from 'vue';
import AppDatePicker from '../../src/components/AppDatePicker.vue';
import AppPopover from '../../src/components/AppPopover.vue';

const findPopover = () => document.querySelector('.app-popover');
const findDialogs = () => document.querySelectorAll('[role="dialog"]');

let wrapper;
const mountPopover = (props = {}) =>
    (wrapper = mount(
        {
            components: { AppPopover, AppDatePicker },
            template: `
                <AppPopover label="Edit date" v-bind="$attrs">
                    <template #trigger="{ open }">
                        <span class="row-text">{{ open ? 'open' : 'closed' }}</span>
                    </template>
                    <template #default="{ close }">
                        <AppDatePicker model-value="2026-09-23" aria-label="Start date" />
                        <button class="done" type="button" @click="close">Done</button>
                    </template>
                </AppPopover>
                <button class="outside" type="button">Outside</button>
            `,
        },
        {
            attrs: props,
            attachTo: document.body,
            global: { stubs: { transition: true } },
        },
    ));

const openPopover = async () => {
    await wrapper.find('.app-popover-trigger').trigger('click');
    await nextTick();
};

describe('AppPopover', () => {
    afterEach(() => {
        wrapper.unmount();
        document.body.innerHTML = '';
    });

    it('opens a labelled dialog under the trigger and moves focus into it', async () => {
        mountPopover();
        const trigger = wrapper.find('.app-popover-trigger');

        expect(findPopover()).toBeNull();
        expect(trigger.attributes('aria-haspopup')).toBe('dialog');
        expect(trigger.attributes('aria-expanded')).toBe('false');
        expect(trigger.text()).toBe('closed');

        await openPopover();

        expect(trigger.attributes('aria-expanded')).toBe('true');
        expect(trigger.text()).toBe('open');
        expect(findPopover().getAttribute('aria-label')).toBe('Edit date');
        expect(document.activeElement).toBe(findPopover());
    });

    it('closes on Escape and gives focus back to the trigger', async () => {
        mountPopover();
        await openPopover();

        findPopover().dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        );
        await nextTick();

        expect(findPopover()).toBeNull();
        expect(document.activeElement).toBe(
            wrapper.find('.app-popover-trigger').element,
        );
    });

    it('closes on a click outside', async () => {
        mountPopover();
        await openPopover();

        await wrapper.find('.outside').trigger('click');

        expect(findPopover()).toBeNull();
    });

    it('closes from the close function the default slot receives', async () => {
        mountPopover();
        await openPopover();

        findPopover().querySelector('.done').click();
        await nextTick();

        expect(findPopover()).toBeNull();
    });

    it('stays open while a date picker inside it is used', async () => {
        mountPopover();
        await openPopover();

        findPopover().querySelector('[aria-label="Start date"]').click();
        await nextTick();
        await nextTick();
        expect(findDialogs()).toHaveLength(2);

        const day = document.querySelector('[data-iso="2026-09-24"]');
        findPopover().dispatchEvent(
            new FocusEvent('focusout', {
                bubbles: true,
                relatedTarget: day,
            }),
        );
        day.click();
        await nextTick();

        expect(findPopover()).not.toBeNull();
        expect(findDialogs()).toHaveLength(1);
    });

    it('does not open when disabled', async () => {
        mountPopover({ disabled: true });

        await openPopover();

        expect(findPopover()).toBeNull();
    });
});
