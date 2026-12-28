"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/lib/auth";
import { getCurrentUser, requireUser } from "@/lib/auth-guards";
import {
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  profileUpdateSchema,
  addressSchema,
} from "@/lib/validations/auth";
import { checkRateLimit, generateSecureToken, hashToken } from "@/lib/security";
import { AuthError } from "next-auth";

export interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
  message?: string;
}

export async function registerCustomerAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check your registration details.",
    };
  }

  const { name, email, phone, password } = parsed.data;
  const limit = checkRateLimit(`register:${email}`, 5, 60_000 * 10);
  if (!limit.allowed) {
    return {
      success: false,
      error: "Too many registration attempts. Please try again later.",
    };
  }

  try {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
      select: { email: true, phone: true },
    });

    if (existing) {
      return {
        success: false,
        error:
          existing.email === email
            ? "An account with this email already exists."
            : "An account with this mobile number already exists.",
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Public registration strictly creates CUSTOMER role only.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "CUSTOMER",
        isActive: true,
      },
      select: { id: true },
    });

    return {
      success: true,
      data: { id: user.id },
      message: "Account created successfully. Please sign in.",
    };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      error: "Unable to create account right now. Please try again.",
    };
  }
}

export async function loginAction(params: {
  email: string;
  password: string;
  redirectTo?: string;
  requireAdminRole?: boolean;
}): Promise<ActionResult<{ role: string }>> {
  try {
    const email = params.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: { role: true, isActive: true },
    });

    if (params.requireAdminRole) {
      const adminSet = new Set(["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"]);
      if (!user || !user.isActive || !adminSet.has(user.role)) {
        return {
          success: false,
          error: "Invalid administrator credentials.",
        };
      }
    }

    await signIn("credentials", {
      email,
      password: params.password,
      redirect: false,
    });

    return {
      success: true,
      data: { role: user?.role ?? "CUSTOMER" },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }
    const message =
      error instanceof Error ? error.message : "Invalid email or password.";
    return {
      success: false,
      error: message.includes("Too many")
        ? message
        : "Invalid email or password.",
    };
  }
}

export async function logoutAction() {
  await signOut({ redirect: false });
  return { success: true };
}

export async function requestPasswordResetAction(
  input: unknown
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Enter a valid email address.",
    };
  }

  const { email } = parsed.data;
  const limit = checkRateLimit(`reset:${email}`, 3, 60_000 * 15);
  if (!limit.allowed) {
    return {
      success: false,
      error: "Please wait before requesting another password reset link.",
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, isActive: true },
    });

    if (user && user.isActive) {
      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      // Do NOT fake email delivery. Log only in development when SMTP is not configured.
      if (!process.env.SMTP_HOST && process.env.NODE_ENV !== "production") {
        console.info(
          `\n[DEV PASSWORD RESET] SMTP is not configured.\nReset link for ${user.email}: ${resetUrl}\n`
        );
      } else if (!process.env.SMTP_HOST) {
        console.warn(
          "[PASSWORD RESET] SMTP credentials are not configured in production."
        );
      }
    }

    return {
      success: true,
      message:
        "If an account exists for this email, password reset instructions have been processed. Note: email delivery requires SMTP credentials to be configured.",
    };
  } catch (error) {
    console.error("Password reset request error:", error);
    return {
      success: false,
      error: "Unable to process password reset request.",
    };
  }
}

export async function resetPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid reset request.",
    };
  }

  const { token, password } = parsed.data;
  const tokenHash = hashToken(token);

  try {
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, isActive: true } } },
    });

    if (
      !record ||
      record.usedAt ||
      record.expiresAt < new Date() ||
      !record.user.isActive
    ) {
      return {
        success: false,
        error: "This reset link is invalid or has expired.",
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return {
      success: true,
      message: "Password updated successfully. You can now sign in.",
    };
  } catch (error) {
    console.error("Password reset error:", error);
    return {
      success: false,
      error: "Failed to reset password.",
    };
  }
}

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = profileUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid profile details.",
      };
    }

    const existingPhone = await prisma.user.findFirst({
      where: { phone: parsed.data.phone, NOT: { id: user.id } },
    });
    if (existingPhone) {
      return {
        success: false,
        error: "This mobile number is already used by another account.",
      };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
      },
    });

    revalidatePath("/account");
    revalidatePath("/account/profile");
    return { success: true, message: "Profile updated successfully." };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update profile.",
    };
  }
}

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid password input.",
      };
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });

    if (!dbUser?.passwordHash) {
      return { success: false, error: "Password cannot be changed for this account." };
    }

    const valid = await bcrypt.compare(
      parsed.data.currentPassword,
      dbUser.passwordHash
    );
    if (!valid) {
      return { success: false, error: "Current password is incorrect." };
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    return { success: true, message: "Password changed successfully." };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to change password.",
    };
  }
}

export async function saveAddressAction(
  input: unknown,
  addressId?: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = addressSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid address details.",
      };
    }

    await prisma.$transaction(async (tx) => {
      if (parsed.data.isDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }

      if (addressId) {
        const owned = await tx.address.findFirst({
          where: { id: addressId, userId: user.id },
        });
        if (!owned) throw new Error("Address not found.");
        await tx.address.update({
          where: { id: addressId },
          data: {
            ...parsed.data,
            line2: parsed.data.line2 || null,
            landmark: parsed.data.landmark || null,
          },
        });
      } else {
        const count = await tx.address.count({ where: { userId: user.id } });
        await tx.address.create({
          data: {
            userId: user.id,
            ...parsed.data,
            line2: parsed.data.line2 || null,
            landmark: parsed.data.landmark || null,
            isDefault: count === 0 ? true : parsed.data.isDefault,
          },
        });
      }
    });

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return {
      success: true,
      message: addressId ? "Address updated." : "Address saved.",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save address.",
    };
  }
}

export async function deleteAddressAction(addressId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await prisma.address.deleteMany({
      where: { id: addressId, userId: user.id },
    });
    revalidatePath("/account/addresses");
    return { success: true, message: "Address removed." };
  } catch {
    return { success: false, error: "Failed to remove address." };
  }
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await prisma.$transaction([
      prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      }),
      prisma.address.updateMany({
        where: { id: addressId, userId: user.id },
        data: { isDefault: true },
      }),
    ]);
    revalidatePath("/account/addresses");
    return { success: true, message: "Default address updated." };
  } catch {
    return { success: false, error: "Failed to update default address." };
  }
}

export async function getSessionUserAction() {
  return await getCurrentUser();
}
