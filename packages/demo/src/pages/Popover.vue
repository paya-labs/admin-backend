<script setup>
import {
    AppButton,
    AppCheckbox,
    AppDatePicker,
    AppIcon,
    AppInput,
    AppPopover,
    parseIsoDate,
    toIsoDate,
} from '@paya-labs/admin-ui';
import { computed, ref } from 'vue';

const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 60_000;
const SHORTEST_RANGE_MINUTES = 15;

const range = ref({
    startDate: '2027-01-01',
    startTime: '16:15',
    endDate: '2027-01-01',
    endTime: '16:45',
    allDay: false,
});

const toDate = (isoDate, time) => new Date(`${isoDate}T${time}`);
const toTime = (date) => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};
const addMinutes = (date, minutes) =>
    new Date(date.getTime() + minutes * MS_PER_MINUTE);

const start = computed(() =>
    toDate(range.value.startDate, range.value.startTime),
);
const end = computed(() => toDate(range.value.endDate, range.value.endTime));
const durationMinutes = computed(
    () => (end.value.getTime() - start.value.getTime()) / MS_PER_MINUTE,
);

const setEnd = (date) => {
    range.value.endDate = toIsoDate(date);
    range.value.endTime = toTime(date);
};

const moveStart = (startDate, startTime) => {
    const keptDuration = durationMinutes.value;
    range.value.startDate = startDate;
    range.value.startTime = startTime;
    setEnd(addMinutes(start.value, keptDuration));
};

const changeEnd = (endDate, endTime) => {
    range.value.endDate = endDate;
    range.value.endTime = endTime;
    if (durationMinutes.value < SHORTEST_RANGE_MINUTES) {
        setEnd(addMinutes(start.value, SHORTEST_RANGE_MINUTES));
    }
};

const dayFormat = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});
const formatDay = (isoDate) => dayFormat.format(parseIsoDate(isoDate));

const endsOnStartDay = computed(
    () => range.value.startDate === range.value.endDate,
);

const whenText = computed(() => {
    const { startDate, startTime, endDate, endTime, allDay } = range.value;
    if (allDay && endsOnStartDay.value) return formatDay(startDate);
    if (allDay) return `${formatDay(startDate)} – ${formatDay(endDate)}`;
    if (endsOnStartDay.value) {
        return `${formatDay(startDate)} · ${startTime} – ${endTime}`;
    }
    return `${formatDay(startDate)} ${startTime} – ${formatDay(endDate)} ${endTime}`;
});

const durationText = computed(() => {
    if (range.value.allDay) return 'All day';
    if (!endsOnStartDay.value) return '';
    const hours = Math.floor(durationMinutes.value / MINUTES_PER_HOUR);
    const minutes = durationMinutes.value % MINUTES_PER_HOUR;
    if (hours === 0) return `${minutes} min`;
    if (minutes === 0) return `${hours} h`;
    return `${hours} h ${minutes} min`;
});

const endTimeListStart = computed(() => {
    if (endsOnStartDay.value) return range.value.startTime;
    return '';
});

const location = ref('Room 2');

const REPEAT_CHOICES = ['Does not repeat', 'Every week', 'Every month'];
const repeat = ref(REPEAT_CHOICES[0]);

const dueDate = ref('');

const FIELD_HEADING_CLASS =
    'text-muted text-xs font-medium tracking-wide uppercase';
</script>

<template>
    <div class="space-y-8">
        <div>
            <h1 class="text-text text-2xl font-bold">Popover</h1>
            <p class="text-muted mt-1">
                A row that shows a value and opens a panel under it to edit that
                value. You draw the row and the panel; the popover handles
                position, focus and closing.
            </p>
            <p class="text-muted mt-1 text-sm">
                Use it when one row stands for several fields, as a date and
                time range does. For one choice from a list use
                <code>AppSelect</code>; for a single date use
                <code>AppDatePicker</code>.
            </p>
        </div>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Several fields behind one row
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        The date row and the location row are popovers. The date
                        panel holds ordinary <code>AppDatePicker</code> fields,
                        and opening one of them keeps the panel open. The page
                        owns the rules: moving the start keeps the duration, and
                        the end cannot come before the start.
                    </p>
                    <div class="w-[400px] max-w-full space-y-1">
                        <AppPopover label="Date and time">
                            <template #trigger>
                                <AppIcon
                                    name="clock"
                                    size="sm"
                                    class="text-muted shrink-0"
                                />
                                <span class="text-text truncate">
                                    {{ whenText }}
                                </span>
                                <span class="text-muted shrink-0">
                                    {{ durationText }}
                                </span>
                            </template>

                            <div class="w-[304px] max-w-full space-y-3">
                                <div class="flex items-center justify-between">
                                    <span :class="FIELD_HEADING_CLASS">
                                        Start
                                    </span>
                                    <AppCheckbox
                                        v-model="range.allDay"
                                        label="All day"
                                    />
                                </div>
                                <div class="grid grid-cols-[1fr_7rem] gap-2">
                                    <AppDatePicker
                                        :model-value="range.startDate"
                                        size="sm"
                                        aria-label="Start date"
                                        @update:model-value="
                                            moveStart($event, range.startTime)
                                        "
                                    />
                                    <AppDatePicker
                                        v-if="!range.allDay"
                                        :model-value="range.startTime"
                                        mode="time"
                                        size="sm"
                                        aria-label="Start time"
                                        @update:model-value="
                                            moveStart(range.startDate, $event)
                                        "
                                    />
                                </div>
                                <span :class="[FIELD_HEADING_CLASS, 'block']">
                                    End
                                </span>
                                <div class="grid grid-cols-[1fr_7rem] gap-2">
                                    <AppDatePicker
                                        :model-value="range.endDate"
                                        size="sm"
                                        :min="range.startDate"
                                        aria-label="End date"
                                        @update:model-value="
                                            changeEnd($event, range.endTime)
                                        "
                                    />
                                    <AppDatePicker
                                        v-if="!range.allDay"
                                        :model-value="range.endTime"
                                        mode="time"
                                        size="sm"
                                        :from="endTimeListStart"
                                        aria-label="End time"
                                        @update:model-value="
                                            changeEnd(range.endDate, $event)
                                        "
                                    />
                                </div>
                            </div>
                        </AppPopover>

                        <AppPopover label="Location">
                            <template #trigger>
                                <AppIcon
                                    name="map-pin"
                                    size="sm"
                                    class="text-muted shrink-0"
                                />
                                <span
                                    v-if="location"
                                    class="text-text truncate"
                                >
                                    {{ location }}
                                </span>
                                <span v-else class="text-muted">
                                    Add a location
                                </span>
                            </template>
                            <template #default="{ close }">
                                <div class="w-64 space-y-3">
                                    <AppInput
                                        v-model="location"
                                        size="sm"
                                        aria-label="Location"
                                        @keydown.enter="close"
                                    />
                                    <div class="flex justify-end">
                                        <AppButton size="sm" @click="close">
                                            Done
                                        </AppButton>
                                    </div>
                                </div>
                            </template>
                        </AppPopover>
                    </div>
                    <p class="text-muted text-sm tabular-nums">
                        Start: {{ range.startDate }} {{ range.startTime }} ·
                        End: {{ range.endDate }} {{ range.endTime }} · All day:
                        {{ range.allDay ? 'yes' : 'no' }} · Location:
                        {{ location || '—' }}
                    </p>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                What the slots receive
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        <code>#trigger="{ open }"</code> lets the row react to
                        the panel; here it turns the chevron.
                        <code>#default="{ close }"</code> closes the panel and
                        returns focus to the row; here each choice calls it.
                    </p>
                    <div class="w-[400px] max-w-full">
                        <AppPopover label="Repeat">
                            <template #trigger="{ open }">
                                <span class="text-text flex-1 truncate">
                                    {{ repeat }}
                                </span>
                                <AppIcon
                                    name="chevron-down"
                                    size="sm"
                                    :class="[
                                        'text-muted shrink-0 transition-transform',
                                        open ? 'rotate-180' : '',
                                    ]"
                                />
                            </template>
                            <template #default="{ close }">
                                <div class="-m-1.5 flex w-48 flex-col">
                                    <button
                                        v-for="choice in REPEAT_CHOICES"
                                        :key="choice"
                                        type="button"
                                        class="text-text hover:bg-surface-hover focus-visible:ring-focus-ring cursor-pointer rounded-md px-2 py-1.5 text-left text-[13px] focus-visible:ring-2 focus-visible:outline-none"
                                        @click="
                                            repeat = choice;
                                            close();
                                        "
                                    >
                                        {{ choice }}
                                    </button>
                                </div>
                            </template>
                        </AppPopover>
                    </div>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Nothing set, and disabled
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        The popover has no placeholder of its own: the row is
                        your slot, so an empty value is whatever you draw for
                        it. <code>disabled</code> dims the row and stops it
                        opening.
                    </p>
                    <div class="w-[400px] max-w-full space-y-1">
                        <AppPopover label="Due date">
                            <template #trigger>
                                <AppIcon
                                    name="calendar"
                                    size="sm"
                                    class="text-muted shrink-0"
                                />
                                <span v-if="dueDate" class="text-text">
                                    Due {{ formatDay(dueDate) }}
                                </span>
                                <span v-else class="text-muted">
                                    Set a due date
                                </span>
                            </template>
                            <div class="w-56">
                                <AppDatePicker
                                    v-model="dueDate"
                                    size="sm"
                                    clearable
                                    aria-label="Due date"
                                />
                            </div>
                        </AppPopover>
                        <AppPopover label="Date and time" disabled>
                            <template #trigger>
                                <AppIcon
                                    name="clock"
                                    size="sm"
                                    class="text-muted shrink-0"
                                />
                                <span class="text-text truncate">
                                    Thu, 24 Dec 2026 · 10:00 – 10:30
                                </span>
                                <span class="text-muted shrink-0">past</span>
                            </template>
                        </AppPopover>
                    </div>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Keyboard and closing
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <ul
                    class="text-muted max-w-2xl list-disc space-y-1 pl-5 text-sm"
                >
                    <li>
                        Enter or Space on the row opens the panel and moves
                        focus into it; Tab then walks its fields.
                    </li>
                    <li>
                        Escape closes it and returns focus to the row. So does
                        Tab past the last field.
                    </li>
                    <li>
                        A click outside, scrolling the page or resizing the
                        window closes it without moving focus.
                    </li>
                    <li>
                        A date picker opened from the panel counts as inside it,
                        also on phones (below 768px), where the picker is a
                        bottom sheet.
                    </li>
                </ul>
            </div>
        </section>
    </div>
</template>
