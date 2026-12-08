import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import { SubscriptionPlansCard } from '@/features/wallet/components/subscription-plans-card'
import en from '@/i18n/locales/en.json'
import { api } from '@/lib/api'

import { SubscriptionsMutateDrawer } from '../components/subscriptions-mutate-drawer'
import { SubscriptionsProvider } from '../components/subscriptions-provider'
import {
  PLAN_FORM_DEFAULTS,
  formValuesToPlanPayload,
  planToFormValues,
} from '../lib/plan-form'
import type { PlanRecord } from '../types'

const i18n = createInstance()
const plan: PlanRecord = {
  plan: {
    ...PLAN_FORM_DEFAULTS,
    id: 1,
    title: 'Cycle plan',
    currency: 'USD',
    price_amount: 10,
  },
}

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    nsSeparator: false,
    resources: { en },
    interpolation: { escapeValue: false },
  })
})

function renderWithProviders(children: React.ReactNode): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  client.setQueryData(['system-options'], { success: true, data: [] })
  render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </QueryClientProvider>
  )
}

it('defaults legacy plans to unrestricted and preserves both switch values in the payload', () => {
  const legacy = { ...plan.plan }
  delete legacy.limit_one_per_cycle
  expect(planToFormValues(legacy).limit_one_per_cycle).toBe(false)
  for (const enabled of [true, false]) {
    const values = planToFormValues({
      ...plan.plan,
      limit_one_per_cycle: enabled,
    })
    expect(formValuesToPlanPayload(values).plan.limit_one_per_cycle).toBe(
      enabled
    )
  }
})

it('allows the operator to toggle the cycle limit using the keyboard and saves the value', async () => {
  const user = userEvent.setup()
  vi.spyOn(api, 'get').mockResolvedValue({ data: { success: true, data: [] } })
  const post = vi
    .spyOn(api, 'post')
    .mockResolvedValue({ data: { success: true } })
  renderWithProviders(
    <SubscriptionsProvider>
      <SubscriptionsMutateDrawer open onOpenChange={vi.fn()} />
    </SubscriptionsProvider>
  )
  const toggle = await screen.findByRole('switch', {
    name: 'Limit to one purchase per cycle',
  })
  expect(toggle).not.toBeChecked()
  act(() => toggle.focus())
  await user.keyboard(' ')
  expect(toggle).toBeChecked()
  await user.type(screen.getByLabelText('Plan Title'), 'New cycle plan')
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  await waitFor(() =>
    expect(post).toHaveBeenCalledWith(
      '/api/subscription/admin/plans',
      expect.objectContaining({
        plan: expect.objectContaining({ limit_one_per_cycle: true }),
      })
    )
  )
})

it.each([
  {
    name: 'active with exhausted quota',
    limited: true,
    status: 'active',
    endOffset: 3600,
    blocked: true,
  },
  {
    name: 'expired before status refresh',
    limited: true,
    status: 'active',
    endOffset: -1,
    blocked: false,
  },
  {
    name: 'cancelled',
    limited: true,
    status: 'cancelled',
    endOffset: 3600,
    blocked: false,
  },
  {
    name: 'restriction disabled',
    limited: false,
    status: 'active',
    endOffset: 3600,
    blocked: false,
  },
])('shows the correct purchase availability when $name', async (tc) => {
  const subscription = {
    subscription: {
      id: 1,
      user_id: 1,
      plan_id: 1,
      status: tc.status,
      start_time: 1,
      end_time: Math.floor(Date.now() / 1000) + tc.endOffset,
      amount_total: 100,
      amount_used: 100,
    },
  }
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === '/api/subscription/plans') {
      return {
        data: {
          success: true,
          data: [{ plan: { ...plan.plan, limit_one_per_cycle: tc.limited } }],
        },
      }
    }
    return {
      data: {
        success: true,
        data: { subscriptions: [], all_subscriptions: [subscription] },
      },
    }
  })
  renderWithProviders(<SubscriptionPlansCard topupInfo={null} />)
  if (tc.blocked) {
    expect(
      await screen.findByRole('button', { name: 'Limit Reached' })
    ).toBeDisabled()
    expect(
      screen.queryByRole('button', { name: 'Subscribe Now' })
    ).not.toBeInTheDocument()
  } else {
    expect(
      await screen.findByRole('button', { name: 'Subscribe Now' })
    ).toBeEnabled()
  }
})
