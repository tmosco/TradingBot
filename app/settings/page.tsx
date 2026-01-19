"use client"

import { useState, useEffect, useMemo } from "react"

import { Card, CardContent } from "@/components/ui/card"
import { User, Shield, TrendingUp, Settings as SettingsIcon, Bell, Globe, Mail, Smartphone } from "lucide-react"
import SettingsCard from "./SettingCard"
import { useUser } from "@/contexts/user-provider"
import { BottomNav } from "@/components/bottom-nav"
import { updateUserTradeCurrency } from "./action"
import { useToast } from "@/hooks/use-toast"
import { defaultCurrencies as CURRENCIES } from "../components/selectCurrency"

// SECTION TYPE
type SectionType = "profile" | "security" | "trading" | "integrations"

interface SectionConfig {
  icon?: React.ReactNode
  title: string
  description: string
  onSubmit: () => void | Promise<void>
  buttonLabel?: string
  submitButton?: boolean
  fields?: any[]
  toggleItems?: any[]
}

export default function SettingsPage() {
  const { toast } = useToast()
  const { user } = useUser()

  const [activeSection, setActiveSection] = useState<SectionType>("profile")
  const [isLoading, setIsLoading] = useState(false)


  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    timezone: "UTC",
  })


  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: false,
  })


  const [tradingSettings, setTradingSettings] = useState({
    riskLevel: "medium",
    maxDailyLoss: "5",
    stopLoss: "2",
    takeProfit: "5",
    tradingHours: "24/7",
    currency: user?.currency,
    notifications: true,
  })


  const [integrationSettings, setIntegrationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    webhookUrl: "",
    telegramBot: false,
  })

  //Initialize user data
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        phone: "",
        timezone: "UTC",
      })
    }
  }, [user])

  // Helper: generic async save handler
  const handleAsyncSave = async (callback: () => void, successMsg: string) => {
    setIsLoading(true)
    await new Promise((r) => setTimeout(r, 1000))
    callback()
    toast({ title: successMsg })
    setIsLoading(false)
  }

  // === SECTION HANDLERS ===
  const handleSaveProfile = () =>
    handleAsyncSave(() => { }, "Profile Updated")

  const handleChangePassword = async () => {
    if (securityData.newPassword !== securityData.confirmPassword) {
      toast({ title: "Password Mismatch", variant: "destructive" })
      return
    }
    await handleAsyncSave(() => {
      setSecurityData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }))
    }, "Password Changed")
  }

  const handleSaveTradingSettings = async () => {
    setIsLoading(true)
    try {
      const result = await updateUserTradeCurrency({ currency: tradingSettings.currency || "USD" })
      console.log("result", result)

      toast({
        title: "Trading Settings Updated",
        description: "Your trading preferences have been saved.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update trading settings. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }
  const handleSaveIntegrations = () =>
    handleAsyncSave(() => { }, "Integration Settings Updated")

  //  SECTION CONFIG
  const sectionConfig = useMemo(
    () => ({
      profile: {
        icon: <User className="w-5 h-5" />,
        title: "Profile Information",
        description: "Update your personal information and account details.",
        onSubmit: handleSaveProfile,
        buttonLabel: "Save Changes",
        submitButton: true,
        fields: [
          { id: "name", label: "Full Name", value: profileData.name, onChange: (e: any) => setProfileData((p) => ({ ...p, name: e.target.value })) },
          { id: "email", label: "Email Address", type: "email", value: profileData.email, onChange: (e: any) => setProfileData((p) => ({ ...p, email: e.target.value })) },
          { id: "phone", label: "Phone Number", placeholder: "Enter phone number", value: profileData.phone, onChange: (e: any) => setProfileData((p) => ({ ...p, phone: e.target.value })) },
          {
            id: "timezone",
            label: "Timezone",
            select: {
              items: [
                { value: "UTC", label: "UTC" },
                { value: "EST", label: "Eastern Time" },
                { value: "PST", label: "Pacific Time" },
                { value: "GMT", label: "Greenwich Mean Time" },
              ],
              value: profileData.timezone,
              onValueChange: (v: string) => setProfileData((p) => ({ ...p, timezone: v })),
            },
          },
        ],
      },

      security: {
        icon: <Shield className="w-5 h-5" />,
        title: "Security Settings",
        description: "Manage your password and security preferences.",
        submitButton: true,
        onSubmit: handleChangePassword,
        buttonLabel: "Change Password",
        fields: [
          { id: "currentPassword", label: "Current Password", placeholder: "Enter current password", showToggle: true, value: securityData.currentPassword, onChange: (e: any) => setSecurityData((p) => ({ ...p, currentPassword: e.target.value })), colSpan: true },
          { id: "newPassword", label: "New Password", placeholder: "Enter new password", showToggle: true, value: securityData.newPassword, onChange: (e: any) => setSecurityData((p) => ({ ...p, newPassword: e.target.value })) },
          { id: "confirmPassword", label: "Confirm New Password", placeholder: "Confirm new password", type: "password", value: securityData.confirmPassword, onChange: (e: any) => setSecurityData((p) => ({ ...p, confirmPassword: e.target.value })) },
        ],
        toggleItems: [
          {
            title: "Two-Factor Authentication",
            description: "Add an extra layer of security to your account.",
            options: [
              {
                title: "Enable 2FA",
                description: "Secure your account with two-factor authentication.",
                field: "twoFactorEnabled",
                checked: securityData.twoFactorEnabled,
                onChange: (checked: boolean) => setSecurityData((p) => ({ ...p, twoFactorEnabled: checked })),
              },
            ],
          },
        ],
      },

      trading: {
        icon: <TrendingUp className="w-5 h-5" />,
        title: "Trading Preferences",
        description: "Configure automated trading settings and risk management.",
        onSubmit: handleSaveTradingSettings,
        buttonLabel: "Save Changes",
        submitButton: false,
        fields: [
          {
            id: "riskLevel",
            label: "Risk Level",
            select: {
              items: [
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
              ],
              value: tradingSettings.riskLevel,
              onValueChange: (v: string) => setTradingSettings((p) => ({ ...p, riskLevel: v })),
            },
          },
          { id: "maxDailyLoss", label: "Max Daily Loss (%)", value: tradingSettings.maxDailyLoss, onChange: (e: any) => setTradingSettings((p) => ({ ...p, maxDailyLoss: e.target.value })) },
          { id: "stopLoss", label: "Stop Loss (%)", value: tradingSettings.stopLoss, onChange: (e: any) => setTradingSettings((p) => ({ ...p, stopLoss: e.target.value })) },
          { id: "takeProfit", label: "Take Profit (%)", value: tradingSettings.takeProfit, onChange: (e: any) => setTradingSettings((p) => ({ ...p, takeProfit: e.target.value })) },
          {
            id: "tradingHours",
            label: "Trading Hours",
            select: {
              items: [
                { value: "24/7", label: "24/7 Trading" },
                { value: "market", label: "Market Hours Only" },
                { value: "custom", label: "Custom Hours" },
              ],
              value: tradingSettings.tradingHours,
              onValueChange: (v: string) => setTradingSettings((p) => ({ ...p, tradingHours: v })),
            },
          },
          {
            disabled: user?.role === "admin",
            id: "currency",
            label: "Currency",
            select: {
              items: CURRENCIES,
              value: tradingSettings.currency,
              onValueChange: (v: string) => setTradingSettings((p) => ({ ...p, currency: v })),
            },
          },
        ],
        toggleItems: [
          {
            options: [
              {
                title: "Trading Notifications",
                description: "Get notified about important trading events.",
                field: "notifications",
                checked: tradingSettings.notifications,
                onChange: (checked: boolean) =>
                  setTradingSettings((p) => ({ ...p, notifications: checked })),
              },
            ],
          },
        ],
      },

      integrations: {
        icon: <SettingsIcon className="w-5 h-5" />,
        title: "Integrations",
        description: "Manage your integrations and notifications.",
        onSubmit: handleSaveIntegrations,
        buttonLabel: "Save Changes",
        submitButton: false,
        fields: [],
        toggleItems: [
          {
            icon: <Bell className="w-5 h-5" />,
            title: "Notification Settings",
            description: "Choose how you want to receive notifications about your trading activity.",
            options: [
              {
                icon: <Mail className="w-5 h-5 text-gray-500" />,
                title: "Email Notifications",
                description: "Receive updates via email.",
                checked: integrationSettings.emailNotifications,
                onChange: (checked: boolean) => setIntegrationSettings((p) => ({ ...p, emailNotifications: checked })),
              },
              {
                icon: <Smartphone className="w-5 h-5 text-gray-500" />,
                title: "SMS Notifications",
                description: "Receive updates via SMS.",
                checked: integrationSettings.smsNotifications,
                onChange: (checked: boolean) => setIntegrationSettings((p) => ({ ...p, smsNotifications: checked })),
              },
              {
                icon: <Bell className="w-5 h-5 text-gray-500" />,
                title: "Push Notifications",
                description: "Receive browser notifications.",
                checked: integrationSettings.pushNotifications,
                onChange: (checked: boolean) => setIntegrationSettings((p) => ({ ...p, pushNotifications: checked })),
              },
            ],
          },
          {
            saveButton: true,
            icon: <Globe className="w-5 h-5" />,
            title: "External Integrations",
            description: "Connect with external services and platforms.",
            fields: [
              {
                id: "webhookUrl",
                label: "Webhook URL",
                placeholder: "https://your-webhook-url.com",
                value: integrationSettings.webhookUrl,
                onChange: (e: any) => setIntegrationSettings((p) => ({ ...p, webhookUrl: e.target.value })),
              },
            ],
            options: [
              {
                title: "Telegram Bot",
                description: "Get notifications via Telegram",
                checked: integrationSettings.telegramBot,
                onChange: (checked: boolean) => setIntegrationSettings((p) => ({ ...p, telegramBot: checked })),
              },
            ],
          },
        ],
      },
    } as Record<SectionType, SectionConfig>),
    [profileData, securityData, tradingSettings, integrationSettings]
  )

  const activeConfig = sectionConfig[activeSection] as SectionConfig

  const navigationItems = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Shield },
    { id: "trading", label: "Trading", icon: TrendingUp },
    { id: "integrations", label: "Integrations", icon: SettingsIcon },
  ]

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-4 pb-20 md:pb-4">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your account preferences and trading settings.</p>
        </header>

        <div className="grid md:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <aside className="md:col-span-1">
            <Card>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {navigationItems.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setActiveSection(id as SectionType)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${activeSection === id
                          ? "bg-[#245c1a] text-white"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{label}</span>
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </aside>

          {/* Active Section Content */}
          <main className="md:col-span-3">
            <SettingsCard
              icon={activeConfig.icon}
              title={activeConfig.title}
              description={activeConfig.description}
              fields={activeConfig.fields}
              onSubmit={activeConfig.onSubmit}
              isLoading={isLoading}
              buttonLabel={activeConfig.buttonLabel}
              toggleItems={activeConfig.toggleItems}
              submitButton={activeConfig.submitButton}
              activeSection={activeSection}
            />
          </main>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}