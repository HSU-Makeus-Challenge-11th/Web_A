import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Profile {
  nickname: string;
  email: string;
  image: string;
}

export const useProfileStore = create<Profile & {
  updateProfile: (profile: Pick<Profile, "nickname" | "image">) => void;
}>()(
  persist(
    (set) => ({
      nickname: "gs0428",
      email: "gwangsoo@cinemalab.kr",
      image: "",
      updateProfile: (profile) => set(profile),
    }),
    { name: "umcine-profile-preview" },
  ),
);
