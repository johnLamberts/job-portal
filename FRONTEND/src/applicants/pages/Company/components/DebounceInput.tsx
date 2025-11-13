import { ChangeEvent, InputHTMLAttributes, useEffect, useState } from "react";

interface IDebounceInputProps {
    value?: string;
    debounceTime?: number;
    placeholder?: string;
    className?: string;
    onChange: (value: string) => void;

}

export default function DebounceInput({
    value: initialValue = '',
    onChange,
    debounceTime = 500,
    placeholder = '',
    className = '',
    ...props
}: IDebounceInputProps) {
    const [internalValue, setInternalValue] = useState<string>(initialValue);

    useEffect(() => {
        setInternalValue(initialValue);
    }, [initialValue]);


    useEffect(() => {
        const handler = setTimeout(() => {
            if (onChange && internalValue !== initialValue) {
                onChange(internalValue);
            }
        }, debounceTime);

        return () => clearTimeout(handler);
    }, [internalValue, debounceTime, onChange, initialValue])

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        e.stopPropagation();
        e.preventDefault();
        setInternalValue(e.target.value);
    };


    return (
        <input
            value={internalValue}
            onChange={handleChange}
            placeholder={placeholder}
            className={className}
            {...props}
        />
    )

}