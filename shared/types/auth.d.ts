declare module '#auth-utils' {
  interface User {
    id: number
    name: string
    email: string
    picture: string | null
    role: 'ADMIN' | 'CUSTOMER'
  }
}

export {}
