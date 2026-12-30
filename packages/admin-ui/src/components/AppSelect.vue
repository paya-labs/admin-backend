<script
    setup
    lang="ts"
    generic="T extends SelectOption, Multiple extends boolean = false"
>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import type { ControlSize, SelectOption, SelectValue } from '../types';
import AppIcon from './AppIcon.vue';
import type { AppSelectProps, SelectModel } from './AppSelect.types';

const props = withDefaults(defineProps<AppSelectProps<T, Multiple>>(), {
    label: '',
    placeholder: 'Select an option',
    size: 'md',
    variant: 'field',
    icon: undefined,
    searchable: false,
    remoteSearch: false,
    searchPlaceholder: 'Search…',
    error: '',
    hint: '',
    required: false,
    disabled: false,
});

const emit = defineEmits<{
    'update:modelValue': [value: SelectModel<Multiple>];
    search: [query: string];
}>();

defineSlots<{
    value?: (_props: { selected: T[]; values: SelectValue[] }) => unknown;
    option?: (_props: { option: T; selected: boolean }) => unknown;
    empty?: (_props: { query: string }) => unknown;
}>();

const selectId = useId();
const isOpen = ref(false);
const highlightedIndex = ref(-1);
const query = ref('');
const listboxRef = ref<HTMLUListElement | null>(null);
const popoverRef = ref<HTMLDivElement | null>(null);
const searchRef = ref<HTMLInputElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const wrapperRef = ref<HTMLDivElement | null>(null);
const dropdownPos = ref<Record<string, string>>({});

const POPOVER_GAP_PX = 4;
const LIST_MAX_HEIGHT_PX = 240;
const SEARCH_INPUT_HEIGHT_PX = 36;
const SEARCH_BORDER_PX = 1;
const NO_VALUE = '';

const updateDropdownPosition = (): void => {
    if (!triggerRef.value) return;
    const rect = triggerRef.value.getBoundingClientRect();
    // Opens upward when the popover would run off the bottom of the
    // viewport and there is more room above.
    const spaceBelow = window.innerHeight - rect.bottom;
    let popoverMaxHeight = LIST_MAX_HEIGHT_PX;
    if (props.searchable) {
        popoverMaxHeight += SEARCH_INPUT_HEIGHT_PX + SEARCH_BORDER_PX;
    }
    const opensUpward = spaceBelow < popoverMaxHeight && rect.top > spaceBelow;
    const position = {
        position: 'fixed',
        left: `${rect.left}px`,
        width: `${rect.width}px`,
    };
    if (opensUpward) {
        const bottom = window.innerHeight - rect.top + POPOVER_GAP_PX;
        dropdownPos.value = { ...position, bottom: `${bottom}px` };
    } else {
        const top = rect.bottom + POPOVER_GAP_PX;
        dropdownPos.value = { ...position, top: `${top}px` };
    }
};

const selectedValues = computed<SelectValue[]>(() => {
    const model: SelectValue | SelectValue[] | undefined = props.modelValue;
    if (model === undefined || model === NO_VALUE) return [];
    if (Array.isArray(model)) return model;
    return [model];
});

const isSelected = (option: T): boolean =>
    selectedValues.value.includes(option.value);

const selectedOptions = computed(() => props.options.filter(isSelected));

const hasValue = computed(() => selectedValues.value.length > 0);

const displayValue = computed(() =>
    selectedOptions.value.map((option) => option.label).join(', '),
);

const visibleOptions = computed(() => {
    const filtersLocally = props.searchable && !props.remoteSearch;
    if (!filtersLocally || query.value === '') return props.options;
    const needle = query.value.toLowerCase();
    return props.options.filter((option) =>
        option.label.toLowerCase().includes(needle),
    );
});

const hasError = computed(() => Boolean(props.error));

const isInline = computed(() => props.variant === 'inline');

const isMultiple = computed(() => {
    const multiple: unknown = props.multiple;
    const isBareAttribute = multiple === '';
    return multiple === true || isBareAttribute;
});

const triggerTag = computed(() => (isInline.value ? 'div' : 'button'));

const triggerAttrs = computed(() => {
    if (isInline.value) {
        return {
            role: 'button',
            tabindex: props.disabled ? -1 : 0,
            'aria-disabled': props.disabled || undefined,
        };
    }
    return { type: 'button', disabled: props.disabled };
});

const TRIGGER_CLASS =
    'flex w-full items-center gap-2 rounded-md text-left transition-colors duration-[var(--transition-fast)] focus:outline-none';
const FIELD_TRIGGER_CLASS =
    'bg-input-bg disabled:bg-surface-hover focus:ring-focus-ring cursor-pointer border focus:border-transparent focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50';
const INLINE_TRIGGER_CLASS =
    'focus-visible:ring-focus-ring px-2 py-1.5 text-sm focus-visible:ring-2';
const INLINE_ENABLED_CLASS = 'hover:bg-surface-hover cursor-pointer';
const INLINE_DISABLED_CLASS = 'cursor-not-allowed opacity-50';
const FIELD_SIZE_CLASS: Record<ControlSize, string> = {
    sm: 'min-h-[36px] px-3 py-1.5 text-sm',
    md: 'min-h-[44px] px-3 py-2.5',
    lg: 'min-h-[52px] px-3 py-3',
};

const fieldBorderClass = computed(() => {
    if (hasError.value) return 'border-danger focus:ring-danger';
    if (isOpen.value) return 'ring-focus-ring border-transparent ring-2';
    return 'border-input-border';
});

const triggerClass = computed(() => {
    if (isInline.value) {
        return [
            TRIGGER_CLASS,
            INLINE_TRIGGER_CLASS,
            props.disabled ? INLINE_DISABLED_CLASS : INLINE_ENABLED_CLASS,
            isOpen.value ? 'bg-surface-hover' : '',
        ];
    }
    return [
        TRIGGER_CLASS,
        FIELD_TRIGGER_CLASS,
        FIELD_SIZE_CLASS[props.size],
        fieldBorderClass.value,
    ];
});

const optionClass = (option: T, index: number): string => {
    if (option.disabled) return 'text-muted cursor-not-allowed opacity-50';
    if (index === highlightedIndex.value) return 'bg-surface-hover text-text';
    return 'text-text';
};

const scrollSelectedIntoView = (): void => {
    if (!listboxRef.value) return;
    const items = listboxRef.value.querySelectorAll('[role="option"]');
    const item = items[highlightedIndex.value];
    if (item && typeof item.scrollIntoView === 'function') {
        item.scrollIntoView({ block: 'start' });
    }
};

const openDropdown = (): void => {
    isOpen.value = true;
    const selectedIndex = visibleOptions.value.findIndex(isSelected);
    highlightedIndex.value = selectedIndex >= 0 ? selectedIndex : 0;
    updateDropdownPosition();
    nextTick(() => {
        scrollSelectedIntoView();
        searchRef.value?.focus();
    });
};

const closeDropdown = (): void => {
    isOpen.value = false;
    highlightedIndex.value = -1;
    if (query.value !== '') {
        query.value = '';
        emit('search', '');
    }
};

const toggleDropdown = (): void => {
    if (props.disabled) return;
    if (isOpen.value) {
        closeDropdown();
    } else {
        openDropdown();
    }
};

const isNestedControl = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false;
    const control = target.closest('a, button');
    return control !== null && control !== triggerRef.value;
};

const handleTriggerClick = (event: MouseEvent): void => {
    if (isNestedControl(event.target)) return;
    toggleDropdown();
};

const emitValue = (value: SelectValue | SelectValue[]): void => {
    emit('update:modelValue', value as SelectModel<Multiple>);
};

const toggledValues = (option: T): SelectValue[] => {
    if (isSelected(option)) {
        return selectedValues.value.filter((value) => value !== option.value);
    }
    return [...selectedValues.value, option.value];
};

const selectOption = (option: T): void => {
    if (option.disabled) return;
    if (isMultiple.value) {
        emitValue(toggledValues(option));
        return;
    }
    emitValue(option.value);
    closeDropdown();
};

const selectHighlighted = (): void => {
    const option = visibleOptions.value[highlightedIndex.value];
    if (option) {
        selectOption(option);
    }
};

const selectHighlightedOrOpen = (): void => {
    if (isOpen.value) {
        selectHighlighted();
    } else {
        openDropdown();
    }
};

const highlightOption = (option: T, index: number): void => {
    if (option.disabled) return;
    highlightedIndex.value = index;
};

const handleSearchInput = (event: Event): void => {
    query.value = (event.target as HTMLInputElement).value;
    highlightedIndex.value = 0;
    emit('search', query.value);
};

const handleKeydown = (event: KeyboardEvent): void => {
    if (props.disabled) return;
    if (isNestedControl(event.target)) return;

    const isFromSearchInput = event.target === searchRef.value;

    switch (event.key) {
        case ' ':
            if (isFromSearchInput) return;
            event.preventDefault();
            selectHighlightedOrOpen();
            break;

        case 'Enter':
            event.preventDefault();
            selectHighlightedOrOpen();
            break;

        case 'Escape':
            event.preventDefault();
            closeDropdown();
            triggerRef.value?.focus();
            break;

        case 'ArrowDown':
            event.preventDefault();
            if (isOpen.value) {
                moveHighlight(1);
            } else {
                openDropdown();
            }
            break;

        case 'ArrowUp':
            event.preventDefault();
            if (isOpen.value) {
                moveHighlight(-1);
            } else {
                openDropdown();
            }
            break;

        case 'Home':
            if (isFromSearchInput) return;
            event.preventDefault();
            if (isOpen.value) {
                highlightedIndex.value = findNextEnabledIndex(0, 1);
            }
            break;

        case 'End':
            if (isFromSearchInput) return;
            event.preventDefault();
            if (isOpen.value) {
                highlightedIndex.value = findNextEnabledIndex(
                    visibleOptions.value.length - 1,
                    -1,
                );
            }
            break;
    }
};

const findNextEnabledIndex = (
    startIndex: number,
    direction: number,
): number => {
    let index = startIndex;
    const len = visibleOptions.value.length;

    while (index >= 0 && index < len) {
        if (!visibleOptions.value[index].disabled) {
            return index;
        }
        index += direction;
    }

    return highlightedIndex.value;
};

const moveHighlight = (delta: number): void => {
    const options = visibleOptions.value;
    const len = options.length;
    if (len === 0 || options.every((option) => option.disabled)) return;

    let newIndex = highlightedIndex.value + delta;

    if (newIndex < 0) newIndex = len - 1;
    if (newIndex >= len) newIndex = 0;

    const startIndex = newIndex;
    while (options[newIndex]?.disabled) {
        newIndex += delta;
        if (newIndex < 0) newIndex = len - 1;
        if (newIndex >= len) newIndex = 0;
        if (newIndex === startIndex) break;
    }

    highlightedIndex.value = newIndex;
};

watch(highlightedIndex, (index) => {
    if (index >= 0 && listboxRef.value) {
        const items = listboxRef.value.querySelectorAll('[role="option"]');
        const item = items[index];
        if (item && typeof item.scrollIntoView === 'function') {
            item.scrollIntoView({ block: 'nearest' });
        }
    }
});

const handleAncestorScroll = (event: Event): void => {
    if (isOpen.value) {
        if (
            event.target instanceof Node &&
            popoverRef.value?.contains(event.target)
        ) {
            return;
        }
        closeDropdown();
    }
};

const handleClickOutside = (event: MouseEvent): void => {
    const target = event.target as Node;
    const isInsideWrapper = wrapperRef.value?.contains(target);
    const isInsidePopover = popoverRef.value?.contains(target);
    if (!isInsideWrapper && !isInsidePopover) {
        closeDropdown();
    }
};

watch(isOpen, (open) => {
    if (open) {
        window.addEventListener('scroll', handleAncestorScroll, true);
        window.addEventListener('resize', closeDropdown);
        document.addEventListener('click', handleClickOutside);
    } else {
        window.removeEventListener('scroll', handleAncestorScroll, true);
        window.removeEventListener('resize', closeDropdown);
        document.removeEventListener('click', handleClickOutside);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleAncestorScroll, true);
    window.removeEventListener('resize', closeDropdown);
    document.removeEventListener('click', handleClickOutside);
});
</script>

<template>
    <div ref="wrapperRef" class="relative w-full">
        <!-- Label -->
        <label
            v-if="label"
            :id="`${selectId}-label`"
            class="text-text mb-1.5 block text-sm font-medium"
        >
            {{ label }}
            <span v-if="required" class="text-danger ml-0.5">*</span>
        </label>

        <component
            :is="triggerTag"
            ref="triggerRef"
            :id="selectId"
            v-bind="triggerAttrs"
            :aria-expanded="isOpen"
            :aria-haspopup="'listbox'"
            :aria-labelledby="label ? `${selectId}-label` : undefined"
            :aria-describedby="error || hint ? `${selectId}-helper` : undefined"
            :class="triggerClass"
            @click="handleTriggerClick"
            @keydown="handleKeydown"
        >
            <AppIcon
                v-if="icon"
                :name="icon"
                size="sm"
                class="text-muted shrink-0"
            />
            <span
                v-if="hasValue"
                class="app-select-value text-text min-w-0 flex-1 truncate"
            >
                <slot
                    name="value"
                    :selected="selectedOptions"
                    :values="selectedValues"
                >
                    {{ displayValue }}
                </slot>
            </span>
            <span
                v-else
                class="app-select-placeholder text-muted min-w-0 flex-1 truncate"
            >
                {{ placeholder }}
            </span>

            <svg
                v-if="!isInline"
                :class="[
                    'text-muted h-5 w-5 shrink-0 transition-transform duration-200',
                    isOpen && 'rotate-180',
                ]"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
            >
                <path
                    fill-rule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                />
            </svg>
        </component>

        <!-- Dropdown list (teleported to body to escape overflow/transform contexts) -->
        <Teleport to="body">
            <Transition
                enter-active-class="transition duration-150 ease-out"
                enter-from-class="opacity-0 scale-[0.98]"
                enter-to-class="opacity-100 scale-100"
                leave-active-class="transition duration-75 ease-in"
                leave-from-class="opacity-100 scale-100"
                leave-to-class="opacity-0 scale-[0.98]"
            >
                <div
                    v-show="isOpen"
                    ref="popoverRef"
                    :style="dropdownPos"
                    class="app-select-popover border-border bg-surface z-[var(--z-dropdown,9999)] origin-top-left overflow-hidden rounded-lg border shadow-md"
                >
                    <div v-if="searchable" class="border-border border-b">
                        <input
                            ref="searchRef"
                            type="text"
                            :value="query"
                            :placeholder="searchPlaceholder"
                            :aria-label="searchPlaceholder"
                            autocomplete="off"
                            class="app-select-search text-text placeholder:text-muted h-9 w-full bg-transparent px-3.5 text-[13px] focus:outline-none"
                            @input="handleSearchInput"
                            @keydown="handleKeydown"
                        />
                    </div>
                    <ul
                        ref="listboxRef"
                        role="listbox"
                        :aria-multiselectable="isMultiple ? true : undefined"
                        :aria-labelledby="
                            label ? `${selectId}-label` : undefined
                        "
                        class="overflow-auto py-1.5"
                        :style="{ maxHeight: `${LIST_MAX_HEIGHT_PX}px` }"
                    >
                        <li
                            v-for="(option, index) in visibleOptions"
                            :key="option.value"
                            role="option"
                            :aria-selected="isSelected(option)"
                            :aria-disabled="option.disabled"
                            :class="[
                                'relative mx-1.5 flex min-h-8 cursor-pointer flex-col justify-center rounded-md py-1.5 pr-8 pl-2 text-[13px] select-none',
                                optionClass(option, index),
                            ]"
                            @click="selectOption(option)"
                            @mouseenter="highlightOption(option, index)"
                        >
                            <slot
                                name="option"
                                :option="option"
                                :selected="isSelected(option)"
                            >
                                <span class="block truncate">{{
                                    option.label
                                }}</span>
                            </slot>

                            <!-- Checkmark for selected option -->
                            <span
                                v-if="isSelected(option)"
                                class="app-select-check text-text-secondary absolute inset-y-0 right-0 flex items-center pr-2"
                            >
                                <svg
                                    class="h-4 w-4"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        fill-rule="evenodd"
                                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                        clip-rule="evenodd"
                                    />
                                </svg>
                            </span>
                        </li>
                    </ul>
                    <div
                        v-if="searchable && visibleOptions.length === 0"
                        class="app-select-empty text-muted px-3.5 pb-3 text-[13px]"
                    >
                        <slot name="empty" :query="query">No results</slot>
                    </div>
                </div>
            </Transition>
        </Teleport>

        <!-- Helper text -->
        <p
            v-if="error || hint"
            :id="`${selectId}-helper`"
            :class="['mt-1.5 text-sm', hasError ? 'text-danger' : 'text-muted']"
        >
            {{ error || hint }}
        </p>
    </div>
</template>
