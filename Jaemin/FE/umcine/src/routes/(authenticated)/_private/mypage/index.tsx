import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/pages/profile/profile-page";

export const Route = createFileRoute("/(authenticated)/_private/mypage/")({ component: ProfilePage });
