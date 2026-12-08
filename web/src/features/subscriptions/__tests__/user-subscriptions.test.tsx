import { render, screen, within, act } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'
import { api } from '@/lib/api'

import { UserSubscriptionsDialog } from '../components/dialogs/user-subscriptions-dialog'
import { formatTimestamp } from '../lib'
import { PLAN_FORM_DEFAULTS } from '../lib/plan-form'

const i18n = createInstance()

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    nsSeparator: false,
    resources: { en, zh },
    interpolation: { escapeValue: false },
  })
})

it.each([
  { period: 'daily', label: 'Daily', seconds: 0 },
  { period: 'weekly', label: 'Weekly', seconds: 0 },
  { period: 'monthly', label: 'Monthly', seconds: 0 },
  { period: 'custom', label: '2 hours', seconds: 7200 },
  { period: 'never', label: 'No Reset', seconds: 0 },
])('shows $period reset cycles and the next reset time', async (tc) => {
  const now = Math.floor(Date.now() / 1000)
  vi.spyOn(api, 'get').mockImplementation(async (url) => ({
    data: {
      success: true,
      data:
        url === '/api/subscription/admin/plans'
          ? [
              {
                plan: {
                  ...PLAN_FORM_DEFAULTS,
                  id: 1,
                  title: 'Reset plan',
                  quota_reset_period: tc.period,
                  quota_reset_custom_seconds: tc.seconds,
                },
              },
            ]
          : [
              {
                subscription: {
                  id: 1,
                  plan_id: 1,
                  status: 'active',
                  start_time: now - 60,
                  end_time: now + 86400,
                  next_reset_time: now + 3600,
                },
              },
            ],
    },
  }))
  render(
    <I18nextProvider i18n={i18n}>
      <UserSubscriptionsDialog open onOpenChange={vi.fn()} user={{ id: 3 }} />
    </I18nextProvider>
  )
  const row = (await screen.findByText('Reset plan')).closest('tr')
  if (!row) throw new Error('Subscription row not found')
  expect(within(row).getByText(tc.label)).toBeVisible()
  expect(
    within(row).getByText(
      `Next reset: ${tc.period === 'never' ? '-' : formatTimestamp(now + 3600)}`
    )
  ).toBeVisible()
  expect(
    screen.getByRole('columnheader', { name: 'Reset Cycle' })
  ).toBeVisible()
  expect(screen.getByRole('dialog')).toHaveClass('sm:max-w-6xl')
  expect(screen.getByRole('table')).toHaveClass('min-w-[1040px]')
  await act(() => i18n.changeLanguage('zh'))
  expect(
    screen.getByRole('columnheader', { name: zh.translation['Reset Cycle'] })
  ).toBeVisible()
})

it.each([
  {
    name: 'expired',
    status: 'active',
    endOffset: -1,
    nextOffset: 3600,
    missingPlan: false,
  },
  {
    name: 'invalidated',
    status: 'cancelled',
    endOffset: 86400,
    nextOffset: 3600,
    missingPlan: false,
  },
  {
    name: 'no scheduled reset',
    status: 'active',
    endOffset: 86400,
    nextOffset: 0,
    missingPlan: false,
  },
  {
    name: 'reset beyond expiry',
    status: 'active',
    endOffset: 60,
    nextOffset: 3600,
    missingPlan: false,
  },
  {
    name: 'missing plan',
    status: 'active',
    endOffset: 86400,
    nextOffset: 0,
    missingPlan: true,
  },
])('does not show an upcoming reset for $name', async (tc) => {
  const now = Math.floor(Date.now() / 1000)
  const plans = tc.missingPlan
    ? []
    : [
        {
          plan: {
            ...PLAN_FORM_DEFAULTS,
            id: 1,
            title: 'Reset plan',
            quota_reset_period: 'daily',
          },
        },
      ]
  vi.spyOn(api, 'get').mockImplementation(async (url) => ({
    data: {
      success: true,
      data:
        url === '/api/subscription/admin/plans'
          ? plans
          : [
              {
                subscription: {
                  id: 1,
                  plan_id: 1,
                  status: tc.status,
                  start_time: now - 60,
                  end_time: now + tc.endOffset,
                  next_reset_time: tc.nextOffset ? now + tc.nextOffset : 0,
                },
              },
            ],
    },
  }))
  render(
    <I18nextProvider i18n={i18n}>
      <UserSubscriptionsDialog open onOpenChange={vi.fn()} user={{ id: 3 }} />
    </I18nextProvider>
  )
  expect(await screen.findByText('Next reset: -')).toBeVisible()
  if (tc.missingPlan) expect(screen.getByText('Unknown')).toBeVisible()
})
