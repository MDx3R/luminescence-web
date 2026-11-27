import type { Preview } from "@storybook/react-vite";

import { Providers } from "@/app/providers";

import "@/app/globals.css";
import "./storybook.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <Providers>
        <div
          data-testid="vrt-stage"
          className="inline-block w-max max-w-full bg-bg p-[var(--space-4)] align-top"
        >
          <Story />
        </div>
      </Providers>
    ),
  ],
  parameters: {
    layout: "fullscreen",
  },
};

export default preview;
