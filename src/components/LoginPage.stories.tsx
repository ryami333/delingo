import { LoginPage } from "./LoginPage";
import type { Meta, StoryObj } from "@storybook/tanstack-react";

const meta = {
  component: LoginPage,
} satisfies Meta<typeof LoginPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: { error: "callback_failed" },
};
