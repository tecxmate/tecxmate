import { logout } from "@/lib/account-admin"

export const dynamic = "force-dynamic"

export const POST = (request: Request) => logout(request)
