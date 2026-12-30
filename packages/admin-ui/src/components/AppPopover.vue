<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePopover } from '../composables/usePopover';

defineOptions({ inheritAttrs: false });

interface Props {
    label: string;
    disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    disabled: false,
});

defineSlots<{
    trigger(props: { open: boolean }): unknown;
    default(props: { close: () => void }): unknown;
}>();

const triggerRef = ref<HTMLButtonElement | null>(null);
const popoverRef = ref<HTMLDivElement | null>(null);
const { isOpen, style, close, toggle, onFocusOut, onKeydown } = usePopover(
    triggerRef,
    popoverRef,
);

const TRIGGER_CLASS =
    'app-popover-trigger focus-visible:ring-focus-ring flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors duration-[var(--transition-fast)] focus:outline-none focus-visible:ring-2';
const TRIGGER_ENABLED_CLASS = 'hover:bg-surface-hover cursor-pointer';
const TRIGGER_DISABLED_CLASS = 'cursor-not-allowed opacity-50';
const TRIGGER_OPEN_CLASS = 'bg-surface-hover';

const triggerClass = computed(() => {
    if (props.disabled) return [TRIGGER_CLASS, TRIGGER_DISABLED_CLASS];
    if (isOpen.value) {
        return [TRIGGER_CLASS, TRIGGER_ENABLED_CLASS, TRIGGER_OPEN_CLASS];
    }
    return [TRIGGER_CLASS, TRIGGER_ENABLED_CLASS];
});

const focusPopover = (): void => {
    popoverRef.value?.focus({ preventScroll: true });
};

const closeAndRefocusTrigger = (): void => close(true);
</script>

<template>
    <button
        ref="triggerRef"
        type="button"
        v-bind="$attrs"
        :disabled="disabled"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        :class="triggerClass"
        @click="toggle(focusPopover)"
        @keydown.escape.prevent="closeAndRefocusTrigger"
        @focusout="onFocusOut"
    >
        <slot name="trigger" :open="isOpen" />
    </button>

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
                v-if="isOpen"
                ref="popoverRef"
                role="dialog"
                tabindex="-1"
                :aria-label="label"
                :style="style"
                class="app-popover border-border bg-surface text-text z-[var(--z-dropdown,9999)] w-max max-w-[calc(100vw-1rem)] origin-top-left rounded-lg border p-3 shadow-md focus:outline-none"
                @focusout="onFocusOut"
                @keydown="onKeydown"
            >
                <slot :close="closeAndRefocusTrigger" />
            </div>
        </Transition>
    </Teleport>
</template>
