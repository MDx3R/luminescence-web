import type { Preview } from "@storybook/react-vite";

import { Providers } from "@/app/providers";

import "@/app/globals.css";
import "./storywright.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <Providers>
        <Story />
      </Providers>
    ),
  ],
  parameters: {
    layout: "centered",
  },
};

export default preview;