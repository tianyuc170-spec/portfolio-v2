import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CategoryId } from '../data/works.ts'

export interface LightboxState {
  categoryId: CategoryId
  index: number
}

interface LightboxContextValue {
  state: LightboxState | null
  open: (categoryId: CategoryId, index: number) => void
  close: () => void
  setIndex: (index: number) => void
}

const LightboxContext = createContext<LightboxContextValue | null>(null)

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LightboxState | null>(null)

  const value = useMemo<LightboxContextValue>(
    () => ({
      state,
      open: (categoryId, index) => setState({ categoryId, index }),
      close: () => setState(null),
      setIndex: (index) =>
        setState((prev) => (prev ? { ...prev, index } : null)),
    }),
    [state],
  )

  return (
    <LightboxContext.Provider value={value}>
      {children}
    </LightboxContext.Provider>
  )
}

export function useLightbox(): LightboxContextValue {
  const ctx = useContext(LightboxContext)
  if (!ctx) {
    throw new Error('useLightbox must be used within LightboxProvider')
  }
  return ctx
}
