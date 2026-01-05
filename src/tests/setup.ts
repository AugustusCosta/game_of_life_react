import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import * as React from 'react'
import { act } from 'react'

if (!(React as any).act) {
  ;(React as any).act = act
}

;(globalThis as any).React = React
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})
