import type { IconName } from '../icons';
import type {
    ControlSize,
    SelectOption,
    SelectValue,
    SelectVariant,
} from '../types';

export type SelectModel<Multiple extends boolean> = Multiple extends true
    ? SelectValue[]
    : SelectValue;

export interface AppSelectProps<
    T extends SelectOption,
    Multiple extends boolean = false,
> {
    modelValue?: SelectModel<Multiple>;
    options: T[];
    label?: string;
    placeholder?: string;
    size?: ControlSize;
    variant?: SelectVariant;
    icon?: IconName;
    multiple?: Multiple & boolean;
    searchable?: boolean;
    remoteSearch?: boolean;
    searchPlaceholder?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    disabled?: boolean;
}
