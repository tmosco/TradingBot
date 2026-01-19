"use client"

import { useState } from "react"
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

interface FieldProps {
    id: string
    label: string
    type?: "text" | "email" | "password"
    value: string
    placeholder?: string
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    showToggle?: boolean
    colSpan?: boolean
    disabled?: boolean
    select?: {
        value: string
        placeholder?: string
        onValueChange: (value: string) => void
        items: { value: string; label: string }[]
    }
}

interface ToggleOption {
    icon?: React.ReactNode
    title: string
    description: string
    field: string
    checked: boolean
    onChange: (checked: boolean) => void
    submitButton?: boolean
}

interface ToggleGroup {
    title: string
    description: string
    icon?: React.ReactNode
    fields?: FieldProps[]
    options: ToggleOption[]
    saveButton?: boolean
}

interface SettingsCardProps {
    icon?: React.ReactNode
    title: string
    description: string
    fields?: FieldProps[]
    toggleItems?: ToggleGroup[]
    onSubmit: () => void
    isLoading: boolean
    buttonLabel?: string
    submitButton?: boolean
    activeSection?: string
}

export default function SettingsCard({
    icon,
    title,
    description,
    fields,
    toggleItems,
    onSubmit,
    isLoading,
    buttonLabel = "Save Changes",
    submitButton = false,
    activeSection,
}: SettingsCardProps) {
    const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({})

    const toggleVisibility = (id: string) =>
        setVisibleFields((prev) => ({ ...prev, [id]: !prev[id] }))

    const SubmitButton = (
        <div className="flex justify-end ">
            <Button
                onClick={onSubmit}
                disabled={isLoading}
                className="bg-[#245c1a] hover:bg-[#1a4513]"
            >
                {isLoading ? "Saving..." : buttonLabel}
            </Button>
        </div>
    )

    return (
        <div className="rounded-lg">
            {/* --- MAIN CARD --- */}
            {title && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            {icon}
                            {title}
                        </CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </CardHeader>

                    <CardContent>
                        {/* Main Fields */}
                        <div className="grid md:grid-cols-2 gap-6">
                            {fields?.map((field) => (
                                <div
                                    key={field.id}
                                    className={field.colSpan ? "md:col-span-2" : "md:col-span-1"}
                                >
                                    <Label htmlFor={field.id}>{field.label}</Label>

                                    {field.select ? (
                                        <Select
                                            disabled={field.disabled}
                                            value={field.select.value}
                                            onValueChange={field.select.onValueChange}
                                        >
                                            <SelectTrigger id={field.id}>
                                                <SelectValue placeholder={field.select.placeholder} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {field.select.items.map((item) => (
                                                    <SelectItem key={item.value} value={item.value}>
                                                        {item.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <div className="relative">
                                            <Input
                                                id={field.id}
                                                type={
                                                    field.showToggle
                                                        ? visibleFields[field.id]
                                                            ? "text"
                                                            : "password"
                                                        : field.type || "text"
                                                }
                                                value={field.value}
                                                onChange={field.onChange}
                                                placeholder={field.placeholder}
                                            />
                                            {field.showToggle && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => toggleVisibility(field.id)}
                                                >
                                                    {visibleFields[field.id] ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {submitButton && <div className="md:col-span-2">{SubmitButton}</div>}
                        </div>

                        {/* Trading Section Toggles */}
                        {activeSection === "trading" && (
                            <div className="mt-6 space-y-6">
                                {toggleItems?.map((group) => (
                                    <div key={group.title} className="space-y-4">
                                        {group.fields?.map((f) => (
                                            <div key={f.id}>
                                                <Label htmlFor={f.id}>{f.label}</Label>
                                                <Input
                                                    id={f.id}
                                                    type={f.type || "text"}
                                                    value={f.value}
                                                    onChange={f.onChange}
                                                    placeholder={f.placeholder}
                                                />
                                            </div>
                                        ))}

                                        {group.options.map((opt) => (
                                            <div key={opt.field}>
                                                <SettingToggle
                                                    icon={opt.icon}
                                                    title={opt.title}
                                                    description={opt.description}
                                                    checked={opt.checked}
                                                    onChange={opt.onChange}
                                                />
                                                {opt.submitButton && SubmitButton}
                                            </div>
                                        ))}

                                        {group.saveButton && SubmitButton}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Button (if not trading) */}
                        {!submitButton && SubmitButton}
                    </CardContent>
                </Card>
            )}

            {/* --- OTHER SECTIONS --- */}
            {activeSection !== "trading" &&
                toggleItems?.map((group) => (
                    <Card key={group.title} className="mb-6 space-y-4">
                        <CardHeader className="-mb-6">
                            <CardTitle className="flex items-center gap-2">
                                {group.icon}
                                {group.title}
                            </CardTitle>
                            <CardDescription>{group.description}</CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4 mt-2 space-y-4">
                            {group.fields?.map((f) => (
                                <div key={f.id} >
                                    <Label htmlFor={f.id}>{f.label}</Label>
                                    <Input
                                        id={f.id}
                                        type={f.type || "text"}
                                        value={f.value}
                                        onChange={f.onChange}
                                        placeholder={f.placeholder}
                                    />
                                </div>
                            ))}

                            {group.options.map((opt, index) => (
                                <div key={opt.field}>
                                    <SettingToggle
                                        className={index === 0 ? "border-none" : "border-t"}
                                        icon={opt.icon}
                                        title={opt.title}
                                        description={opt.description}
                                        checked={opt.checked}
                                        onChange={opt.onChange}
                                    />
                                    {opt.submitButton && SubmitButton}
                                </div>
                            ))}

                            {group.saveButton && SubmitButton}
                        </CardContent>
                    </Card>
                ))}
        </div>
    )
}

interface SettingToggleProps {
    icon?: React.ReactNode
    title: string
    description: string
    checked: boolean
    onChange: (checked: boolean) => void
    className?: string
}

export const SettingToggle = ({
    icon,
    title,
    description,
    checked,
    onChange,
    className = "",
}: SettingToggleProps) => (
    <div
        className={`flex items-center justify-between border-t border-gray-300 dark:border-gray-700 pt-3 ${className}`}
    >
        <div className="flex items-center gap-3 mb-2">
            {icon && <div className="text-gray-500">{icon}</div>}
            <div>
                <h4 className="font-medium">{title}</h4>
                <p className="text-sm text-gray-500">{description}</p>
            </div>
        </div>
        <Switch checked={checked} onCheckedChange={onChange} />
    </div>
)
