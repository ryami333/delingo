import { Alert, Button, Center, Paper, Stack, Title } from "@mantine/core";

const errorMessages: Record<string, string> = {
  sign_in_failed: "The sign-in could not start. Is Pocket ID set up?",
  callback_failed: "The sign-in failed. Please try again.",
};

export function LoginPage({ next, error }: { next?: string; error?: string }) {
  const signInHref = next
    ? `/auth/sign-in?${new URLSearchParams({ next }).toString()}`
    : "/auth/sign-in";

  return (
    <Center mih="100dvh" p="md">
      <Paper withBorder shadow="sm" p="xl" radius="md" w="min(100%, 380px)">
        <Stack gap="lg">
          <Title order={1}>Delingo</Title>
          {error !== undefined && (
            <Alert color="red" title="Sign-in failed">
              {errorMessages[error] ?? errorMessages.callback_failed}
            </Alert>
          )}
          <Button component="a" href={signInHref} size="md" fullWidth>
            Sign in with Pocket ID
          </Button>
        </Stack>
      </Paper>
    </Center>
  );
}
