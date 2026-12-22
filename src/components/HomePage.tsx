import { createRandomProblemState } from "../helpers/createRandomProblemState";
import { useSettings } from "../helpers/useSettings";
import { signOutServerFn } from "../serverFunctions/signOutServerFn";
import { CheatSheet } from "./CheatSheet";
import { Exercise } from "./Exercise";
import { SettingsMenu } from "./SettingsMenu";
import { AppShell, Button, Center, Group, Stack, Title } from "@mantine/core";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

export function HomePage() {
  const [problem, setProblem] = useState(createRandomProblemState);

  const { settings, toggleSetting } = useSettings();

  const router = useRouter();
  const onSignOut = async () => {
    await signOutServerFn();
    await router.navigate({ to: "/login" });
  };

  return (
    <AppShell header={{ height: 60 }}>
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={3}>Delingo</Title>
          <Button variant="subtle" color="gray" onClick={onSignOut}>
            Sign out
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        <Center pt="xl">
          <div style={{ width: "min(100%, 800px)" }}>
            <Stack align="stretch" gap="xl">
              <Exercise
                key={problem.uuid}
                problem={problem}
                showHints={settings.showHints}
                onNext={() => setProblem(createRandomProblemState())}
              />
              {settings.showCheatSheet && (
                <Center>
                  <CheatSheet />
                </Center>
              )}
            </Stack>
          </div>
        </Center>
      </AppShell.Main>

      <SettingsMenu
        showHints={settings.showHints}
        onToggleShowHints={() => toggleSetting("showHints")}
        showCheatSheet={settings.showCheatSheet}
        onToggleShowCheatSheet={() => toggleSetting("showCheatSheet")}
      />
    </AppShell>
  );
}
