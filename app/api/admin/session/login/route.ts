import { login } from "@/lib/account-admin"

export const dynamic = "force-dynamic"

export const GET = (request: Request) => login(request)
