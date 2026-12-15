import { SignUp } from '@clerk/nextjs'
import { Suspense } from 'react'

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#141614] px-4">
      <Suspense>
        <SignUp appearance={{ variables: { colorPrimary: '#6b8e6e', colorBackground: '#1a1d1a' } }} />
      </Suspense>
    </div>
  )
}
