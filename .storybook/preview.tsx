import type { Preview } from "@storybook/react-vite";

import { Providers } from "@/app/providers";

import "@/app/globals.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <Providers>
        <Story />
      </Providers>
    ),
  ],
  parameters: {
    layout: "padded",
  },
};

export default preview;
