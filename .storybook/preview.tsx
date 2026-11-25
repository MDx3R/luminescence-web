import type { Preview } from "@storybook/react-vite";

import { Providers } from "@/app/providers";

import "@/app/globals.css";
import "./storywright.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <Providers>
        <div className="inline-block w-fit max-w-full align-top">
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
