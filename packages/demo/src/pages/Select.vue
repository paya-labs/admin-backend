<script setup>
import { AppSelect } from '@paya-labs/admin-ui';
import { ref } from 'vue';

const LONG_LIST_LENGTH = 30;
const FAKE_SEARCH_DELAY_MS = 400;
const LINK_CLASS =
    'text-primary-600 dark:text-primary-400 font-medium hover:underline';

const serviceOptions = [
    { value: 'first', label: 'First Appointment', color: '#8b5cf6' },
    { value: 'consultation', label: 'Consultation', color: '#3b82f6' },
    { value: 'check-in', label: 'Check-in', color: '#22c55e' },
    { value: 'follow-up', label: 'Follow-up', color: '#f59e0b' },
    { value: 'procedure', label: 'Procedure', color: '#ef4444' },
    { value: 'emergency', label: 'Emergency', color: '#dc2626' },
];

const serviceOptionsWithOneDisabled = serviceOptions.map((option) => ({
    ...option,
    disabled: option.value === 'emergency',
}));

const reminderOptions = [
    { value: 'none', label: 'No reminder' },
    { value: '1h', label: '1 hour before' },
    { value: '1d', label: '1 day before' },
    { value: '2d', label: '2 days before' },
];

const contactOptions = [
    { value: 1, label: 'Mei Tanaka', phone: '+81 90 5550 1234' },
    { value: 2, label: 'Ethan Foster', phone: '+1 202 555 0147' },
    { value: 3, label: 'Elena Rodriguez', phone: '+34 612 555 048' },
    { value: 4, label: 'James Patel', phone: '+44 7700 555 012' },
    { value: 5, label: 'Olivia Nguyen', phone: '+1 510 555 0176' },
    { value: 6, label: 'Daniel Kowalski', phone: '+48 501 555 034' },
    { value: 7, label: 'Fatima Al-Rashid', phone: '+971 50 555 0199' },
    { value: 8, label: 'Yuki Watanabe', phone: '+81 80 5550 4321' },
];

const longListOptions = Array.from(
    { length: LONG_LIST_LENGTH },
    (_, index) => ({
        value: `item-${index + 1}`,
        label: `Option ${index + 1}`,
    }),
);

const slotService = ref('consultation');
const searchableOption = ref('item-18');
const multipleContacts = ref([2, 5]);

const serverContacts = ref([...contactOptions]);
const remoteContacts = ref([1]);
const remoteOptions = ref([]);
const remoteSearching = ref(false);
let remoteSearchTimer;

function contactsWithIds(ids) {
    return serverContacts.value.filter((contact) =>
        ids.includes(contact.value),
    );
}

function showSelectedRemoteContacts() {
    remoteOptions.value = contactsWithIds(remoteContacts.value);
}

function digitsOf(text) {
    return text.replace(/\D/g, '');
}

function matchesNameOrPhone(contact, query) {
    if (contact.label.toLowerCase().includes(query.toLowerCase())) return true;
    const queryDigits = digitsOf(query);
    if (queryDigits === '') return false;
    return digitsOf(contact.phone).includes(queryDigits);
}

function onRemoteSearch(query) {
    clearTimeout(remoteSearchTimer);
    if (query === '') {
        remoteSearching.value = false;
        showSelectedRemoteContacts();
        return;
    }
    remoteSearching.value = true;
    remoteOptions.value = [];
    remoteSearchTimer = setTimeout(() => {
        remoteOptions.value = serverContacts.value.filter((contact) =>
            matchesNameOrPhone(contact, query),
        );
        remoteSearching.value = false;
    }, FAKE_SEARCH_DELAY_MS);
}

function addRemoteContact(name) {
    const contact = {
        value: serverContacts.value.length + 1,
        label: name,
        phone: 'no phone yet',
    };
    serverContacts.value.push(contact);
    remoteContacts.value = [...remoteContacts.value, contact.value];
    remoteOptions.value = [contact];
}

showSelectedRemoteContacts();

const iconReminder = ref('1h');
const emptyService = ref('');
const emptyContacts = ref([]);
const disabledService = ref('check-in');
const disabledOptionService = ref('follow-up');

const fieldService = ref('procedure');
const fieldContacts = ref([3]);
const fieldSearchable = ref('item-7');
const fieldPlain = ref('1d');
const fieldError = ref('');
</script>

<template>
    <div class="space-y-8">
        <h1 class="text-text text-2xl font-bold">Select</h1>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Your own option and value content
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        <code>#option="{ option, selected }"</code> draws each
                        entry of the list;
                        <code>#value="{ selected }"</code>
                        draws the trigger. The select keeps the check mark, the
                        hover and the keyboard. The options here carry an extra
                        <code>color</code> field that only the page reads.
                    </p>
                    <div class="bg-surface-hover w-[400px] rounded-lg p-4">
                        <AppSelect
                            v-model="slotService"
                            variant="inline"
                            :options="serviceOptions"
                        >
                            <template #value="{ selected: [service] }">
                                <span class="flex items-center gap-2">
                                    <span
                                        class="h-2 w-2 shrink-0 rounded-full"
                                        :style="{
                                            backgroundColor: service.color,
                                        }"
                                    />
                                    {{ service.label }}
                                </span>
                            </template>
                            <template #option="{ option, selected }">
                                <span class="flex items-center gap-2">
                                    <span
                                        class="h-2 w-2 shrink-0 rounded-full"
                                        :style="{
                                            backgroundColor: option.color,
                                        }"
                                    />
                                    <span
                                        class="truncate"
                                        :class="selected ? 'font-semibold' : ''"
                                    >
                                        {{ option.label }}
                                    </span>
                                </span>
                            </template>
                        </AppSelect>
                    </div>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">Search</h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        <code>searchable</code> puts a search input at the top
                        of the list and focuses it. Typing filters the
                        {{ LONG_LIST_LENGTH }} options by label; arrows and
                        Enter work from the input; Escape closes.
                    </p>
                    <div class="bg-surface-hover w-[400px] rounded-lg p-4">
                        <AppSelect
                            v-model="searchableOption"
                            variant="inline"
                            searchable
                            :options="longListOptions"
                        />
                    </div>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Several values with search
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        <code>multiple</code>: the value is an array, a pick
                        adds or removes an entry and the list stays open. With
                        no <code>#value</code> slot the trigger joins the
                        labels.
                    </p>
                    <div class="bg-surface-hover w-[400px] rounded-lg p-4">
                        <AppSelect
                            v-model="multipleContacts"
                            variant="inline"
                            icon="users"
                            multiple
                            searchable
                            placeholder="Add a client…"
                            search-placeholder="Add or remove a client…"
                            :options="contactOptions"
                        />
                    </div>
                    <p class="text-muted text-sm">
                        Value: <code>{{ multipleContacts }}</code>
                    </p>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Search answered by the app
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        <code>remote-search</code>: the select filters nothing
                        itself. It emits <code>search</code> on every keystroke
                        and shows whatever <code>options</code> the app hands
                        back; this page waits {{ FAKE_SEARCH_DELAY_MS }}ms and
                        matches name or phone digits (try <code>555</code>).
                        With an empty query the page lists the selected
                        contacts. <code>#empty</code> shows while searching and
                        when nothing matches; try a new name and add it.
                    </p>
                    <div class="bg-surface-hover w-[400px] rounded-lg p-4">
                        <AppSelect
                            v-model="remoteContacts"
                            variant="inline"
                            icon="user"
                            multiple
                            searchable
                            remote-search
                            placeholder="Add a client…"
                            search-placeholder="Add or remove a client…"
                            :options="remoteOptions"
                            @search="onRemoteSearch"
                        >
                            <template #value="{ values }">
                                <template
                                    v-for="(contact, index) in contactsWithIds(
                                        values,
                                    )"
                                    :key="contact.value"
                                >
                                    <span v-if="index > 0">, </span>
                                    <a
                                        href="#contact"
                                        :class="LINK_CLASS"
                                        @click.prevent
                                    >
                                        {{ contact.label }}
                                    </a>
                                </template>
                            </template>
                            <template #option="{ option }">
                                <div class="truncate">{{ option.label }}</div>
                                <div class="text-muted truncate text-xs">
                                    {{ option.phone }}
                                </div>
                            </template>
                            <template #empty="{ query }">
                                <span v-if="remoteSearching">Searching…</span>
                                <span v-else-if="query === ''">
                                    Type to find a client.
                                </span>
                                <button
                                    v-else
                                    type="button"
                                    :class="LINK_CLASS"
                                    @click="addRemoteContact(query)"
                                >
                                    Add contact "{{ query }}"
                                </button>
                            </template>
                        </AppSelect>
                    </div>
                    <p class="text-muted text-sm">
                        Value: <code>{{ remoteContacts }}</code>
                    </p>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Inline: icon, nothing selected, disabled
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-2xl space-y-4">
                    <p class="text-muted text-sm">
                        In order: an icon and no slots; two with nothing
                        selected, showing the placeholder; a
                        <code>disabled</code> select; one where only the
                        Emergency option is disabled.
                    </p>
                    <div class="bg-surface-hover w-[400px] rounded-lg p-4">
                        <AppSelect
                            v-model="iconReminder"
                            variant="inline"
                            icon="bell"
                            :options="reminderOptions"
                        />
                        <AppSelect
                            v-model="emptyService"
                            variant="inline"
                            placeholder="Add a service…"
                            :options="serviceOptions"
                        />
                        <AppSelect
                            v-model="emptyContacts"
                            variant="inline"
                            icon="user"
                            multiple
                            searchable
                            placeholder="Add a client…"
                            :options="contactOptions"
                        />
                        <AppSelect
                            v-model="disabledService"
                            variant="inline"
                            disabled
                            :options="serviceOptions"
                        />
                        <AppSelect
                            v-model="disabledOptionService"
                            variant="inline"
                            :options="serviceOptionsWithOneDisabled"
                        />
                    </div>
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Field variant with the same parts
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-md space-y-4">
                    <p class="text-muted text-sm">
                        The default bordered select takes the slots,
                        <code>icon</code>, <code>multiple</code> and
                        <code>searchable</code> too.
                    </p>
                    <AppSelect
                        v-model="fieldService"
                        label="Service"
                        :options="serviceOptions"
                    >
                        <template #value="{ selected: [service] }">
                            <span class="flex items-center gap-2">
                                <span
                                    class="h-2 w-2 shrink-0 rounded-full"
                                    :style="{
                                        backgroundColor: service.color,
                                    }"
                                />
                                {{ service.label }}
                            </span>
                        </template>
                        <template #option="{ option }">
                            <span class="flex items-center gap-2">
                                <span
                                    class="h-2 w-2 shrink-0 rounded-full"
                                    :style="{ backgroundColor: option.color }"
                                />
                                <span class="truncate">{{ option.label }}</span>
                            </span>
                        </template>
                    </AppSelect>
                    <AppSelect
                        v-model="fieldContacts"
                        label="Clients"
                        icon="users"
                        multiple
                        searchable
                        placeholder="Add a client…"
                        :options="contactOptions"
                    />
                    <AppSelect
                        v-model="fieldSearchable"
                        label="Searchable, one value"
                        size="sm"
                        searchable
                        :options="longListOptions"
                    />
                </div>
            </div>
        </section>

        <section class="space-y-4">
            <h2 class="text-text text-lg font-semibold">
                Field variant, as before
            </h2>
            <div class="border-border bg-surface rounded-lg border p-6">
                <div class="max-w-md space-y-4">
                    <p class="text-muted text-sm">
                        No slots, no icon, one value: these should look and
                        behave the way every select did before this change.
                    </p>
                    <AppSelect
                        v-model="fieldPlain"
                        label="Reminder"
                        hint="Sent by SMS or email."
                        :options="reminderOptions"
                    />
                    <AppSelect
                        v-model="fieldError"
                        label="Service"
                        required
                        error="Pick a service"
                        placeholder="Select a service..."
                        :options="serviceOptions"
                    />
                    <AppSelect
                        model-value="1d"
                        label="Disabled"
                        disabled
                        :options="reminderOptions"
                    />
                </div>
            </div>
        </section>
    </div>
</template>
