import { cookies } from 'next/headers'
import { createBrowserClient, createServerClient as createSSRClient } from '@supabase/ssr'
import { createClient as createServiceClient, SupabaseClient } from '@supabase/supabase-js'

const getEnv = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !anonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  if (!serviceKey) {
    console.warn('SUPABASE_SERVICE_ROLE_KEY missing: admin operations will fail')
  }

  return { url, anonKey, serviceKey }
}

export const getBrowserSupabaseClient = () => {
  const { url, anonKey } = getEnv()
  return createBrowserClient(url, anonKey)
}

export const getServerSupabaseClient = async () => {
  const { url, anonKey } = getEnv()
  const cookieStore = await cookies()

  return createSSRClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // ignore write failures in edge runtimes
        }
      },
    },
  })
}

export const getServiceSupabaseClient = (): SupabaseClient => {
  const { url, serviceKey } = getEnv()
  if (!serviceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for service client')
  }
  return createServiceClient(url, serviceKey)
}
