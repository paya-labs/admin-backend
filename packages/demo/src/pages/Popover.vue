<script setup>
import {
    AppButton,
    AppCheckbox,
    AppDatePicker,
    AppIcon,
    AppInput,
    AppPopover,
    parseIsoDate,
} from '@paya-labs/admin-ui';
import { computed, ref } from 'vue';

const MINUTES_PER_HOUR = 60;

const appointment = ref({
    startDate: '2027-01-01',
    startTime: '16:15',
    endDate: '2027-01-01',
    endTime: '16:45',
    allDay: false,
});

const dayFormat = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});
const formatDay = (isoDate) => dayFormat.format(parseIsoDate(isoDate));

const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * MINUTES_PER_HOUR + minutes;
};

const endsOnStartDay = computed(
    () => appointment.value.startDate === appointment.value.endDate,
);

const whenText = computed(() => {
    const { startDate, startTime, endDate, endTime, allDay } =
        appointment.value;
    if (allDay && endsOnStartDay.value) return formatDay(startDate);
    if (allDay) return `${formatDay(startDate)} – ${formatDay(endDate)}`;
    if (endsOnStartDay.value) {
        return `${formatDay(startDate)} · ${startTime} – ${endTime}`;
    }
    return `${formatDay(startDate)} ${startTime} – ${formatDay(endDate)} ${endTime}`;
});

const durationText = computed(() => {
    if (appointment.value.allDay) return 'All day';
    if (!endsOnStartDay.value) return '';
    const minutes =
        toMinutes(appointment.value.endTime) -
        toMinutes(appointment.value.startTime);
    return `${minutes} min`;
});

const endTimeListStart = computed(() => {
    if (endsOnStartDay.value) return appointment.value.startTime;
    return '';
});

const location = ref('Room 2');
</script>

<template>
    <div class="space-y-8">
        <h1 class="text-text text-2xl font-bold">Popover</h1>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">Date and time row</h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        The row is the <code>#trigger</code> slot; the panel is
                        the default slot and holds ordinary
                        <code>AppDatePicker</code> fields. Opening one of them
                        keeps the panel open. Escape, a click outside or
                        scrolling the page closes it.
                    </p>
                    <div class="w-[400px] max-w-full">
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
                                    <span
                                        class="text-muted text-xs font-medium tracking-wide uppercase"
                                    >
                                        Start
                                    </span>
                                    <AppCheckbox
                                        v-model="appointment.allDay"
                                        label="All day"
                                    />
                                </div>
                                <div class="grid grid-cols-[1fr_7rem] gap-2">
                                    <AppDatePicker
                                        v-model="appointment.startDate"
                                        size="sm"
                                        aria-label="Start date"
                                    />
                                    <AppDatePicker
                                        v-if="!appointment.allDay"
                                        v-model="appointment.startTime"
                                        mode="time"
                                        size="sm"
                                        aria-label="Start time"
                                    />
                                </div>
                                <span
                                    class="text-muted block text-xs font-medium tracking-wide uppercase"
                                >
                                    End
                                </span>
                                <div class="grid grid-cols-[1fr_7rem] gap-2">
                                    <AppDatePicker
                                        v-model="appointment.endDate"
                                        size="sm"
                                        :min="appointment.startDate"
                                        aria-label="End date"
                                    />
                                    <AppDatePicker
                                        v-if="!appointment.allDay"
                                        v-model="appointment.endTime"
                                        mode="time"
                                        size="sm"
                                        :from="endTimeListStart"
                                        aria-label="End time"
                                    />
                                </div>
                            </div>
                        </AppPopover>
                    </div>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Any content, closed from inside
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        The default slot gets <code>close</code>, which closes
                        the panel and returns focus to the row. The second row
                        is <code>disabled</code>.
                    </p>
                    <div class="w-[400px] max-w-full">
                        <AppPopover label="Location">
                            <template #trigger>
                                <AppIcon
                                    name="globe-alt"
                                    size="sm"
                                    class="text-muted shrink-0"
                                />
                                <span class="text-text truncate">
                                    {{ location || 'No location' }}
                                </span>
                            </template>
                            <template #default="{ close }">
                                <div class="w-64 space-y-3">
                                    <AppInput
                                        v-model="location"
                                        size="sm"
                                        aria-label="Location"
                                    />
                                    <div class="flex justify-end">
                                        <AppButton size="sm" @click="close">
                                            Done
                                        </AppButton>
                                    </div>
                                </div>
                            </template>
                        </AppPopover>
                        <AppPopover label="Location" disabled>
                            <template #trigger>
                                <AppIcon
                                    name="globe-alt"
                                    size="sm"
                                    class="text-muted shrink-0"
                                />
                                <span class="text-text truncate">
                                    Locked row
                                </span>
                            </template>
                        </AppPopover>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>
