import axiosInstance from "@/lib/axios";
import {
  ApiResponse,
  AvatarResponse,
  LoginRequest,
  RegisterRequest,
  IssueCodeRequest,
  UpdateProfileRequest,
  ChangePasswordRequest,
  ResendSetupLinkRequest,
  SetPasswordRequest,
  UserAccount,
} from "@/types";
import {EMAIL_SEND_TIMEOUT_MS} from "@/config/app";
import {type AuthUser, useAuthStore} from "@/stores/auth.store";
import {IS_MOCK, mockDelay} from "@/mocks/config";
import {mockUserAccounts} from "@/mocks/data";
import { mapAccountToAuthUser } from "@/utils";

function getMockProfileAccount() {
    const accountId = useAuthStore.getState().user?.accountId;
    return mockUserAccounts.find(account => account.accountId === accountId)
        ?? mockUserAccounts.find(account => account.employee?.isAdmin)
        ?? mockUserAccounts[0];
}

export const authService = {
    async login(payload: LoginRequest): Promise<UserAccount> {
        if (IS_MOCK) {
            await mockDelay();
            const user = mockUserAccounts.find(u =>
                (u.customer?.email === payload.email || u.employee?.email === payload.email)
            );
            if (!user) throw new Error("Email hoặc mật khẩu không chính xác");
            return user;
        }
        const {data} = await axiosInstance.post<ApiResponse<UserAccount>>(
            "/auth/login",
            payload
        );
        return data.data;
    },

    async register(payload: RegisterRequest): Promise<string> {
        if (IS_MOCK) {
            await mockDelay();
            return "mock-account-id";
        }
        const {data} = await axiosInstance.post<ApiResponse<string>>(
            "/auth/register",
            payload
        );
        return data.data;
    },

    async sendVerificationCode(payload: IssueCodeRequest): Promise<void> {
        if (IS_MOCK) {
            await mockDelay();
            return;
        }
        await axiosInstance.post("/auth/issue-code", payload);
    },

    async logout(): Promise<void> {
        await axiosInstance.post("/auth/logout");
    },

    async getProfile(): Promise<AuthUser> {
        if (IS_MOCK) {
            await mockDelay(200);
            return mapAccountToAuthUser(getMockProfileAccount());
        }
        const {data} = await axiosInstance.get<ApiResponse<UserAccount>>(
            "/auth/me"
        );
        return mapAccountToAuthUser(data.data);
    },

    async updateProfile(payload: UpdateProfileRequest): Promise<AuthUser> {
        if (IS_MOCK) {
            await mockDelay();
            return {
                ...mapAccountToAuthUser(getMockProfileAccount()),
                fullName: payload.fullName,
                phone: payload.phone,
            };
        }
        const {data} = await axiosInstance.put<ApiResponse<UserAccount>>(
            "/profile",
            payload
        );
        return mapAccountToAuthUser(data.data);
    },

    async uploadAvatar(file: File): Promise<AvatarResponse> {
        if (IS_MOCK) {
            const account = getMockProfileAccount();
            const avatarUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result));
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(file);
            });
            account.avatarUrl = avatarUrl;
            return { avatarUrl };
        }

        const payload = new FormData();
        payload.append("file", file);
        const {data} = await axiosInstance.postForm<ApiResponse<AvatarResponse>>(
            "/auth/avatar",
            payload
        );
        return data.data;
    },

    async deleteAvatar(): Promise<AvatarResponse> {
        if (IS_MOCK) {
            getMockProfileAccount().avatarUrl = null;
            return { avatarUrl: null };
        }

        const {data} = await axiosInstance.delete<ApiResponse<AvatarResponse>>("/auth/avatar");
        return data.data;
    },

    async setPassword(payload: SetPasswordRequest): Promise<void> {
        if (IS_MOCK) {
            await mockDelay();
            return;
        }
        await axiosInstance.post<ApiResponse<{ message: string }>>(
            "/auth/set-password",
            payload
        );
    },

    async resendSetupLink(payload: ResendSetupLinkRequest): Promise<void> {
        if (IS_MOCK) {
            await mockDelay();
            return;
        }
        await axiosInstance.post<ApiResponse<{ message: string }>>(
            "/auth/resend-setup-link",
            payload,
            {timeout: EMAIL_SEND_TIMEOUT_MS}
        );
    },

    async changePassword(payload: ChangePasswordRequest): Promise<void> {
        await axiosInstance.put<ApiResponse<{ message: string }>>(
            "/profile/change-password",
            payload
        );
    },
};
