import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { queryOne, execute } from "@/lib/db";
import { signSession, setSessionCookie } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validators";

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: "ADMIN" | "DOCTOR" | "RECEPTIONIST" | "PHARMACIST" | "NURSE";
  avatar_color: string;
  status: "ACTIVE" | "SUSPENDED";
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const { email, password } = parsed.data;

  const user = await queryOne<any>(
    `SELECT id, name, email, password_hash, role, avatar_color, status
     FROM users WHERE email = ? LIMIT 1`,
    [email.toLowerCase()]
  );

  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  if (user.status === "SUSPENDED") {
    return NextResponse.json(
      { error: "This account has been suspended. Contact an administrator." },
      { status: 403 }
    );
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await signSession({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarColor: user.avatar_color,
  });
  await setSessionCookie(token);

  await execute(`UPDATE users SET last_login_at = NOW() WHERE id = ?`, [user.id]).catch(() => {});
  await execute(
    `INSERT INTO activity_log (user_id, action, entity_type, entity_id, details) VALUES (?, 'LOGIN', 'user', ?, ?)`,
    [user.id, user.id, `${user.name} signed in`]
  ).catch(() => {});

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role, avatarColor: user.avatar_color },
  });
}
