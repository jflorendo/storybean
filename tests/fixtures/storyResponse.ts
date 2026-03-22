export const MOCK_STORY_RESPONSE = {
  scenes: [
    {
      id: 1,
      caption: "Ellie the elephant says hello!",
      imagePrompt:
        "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, a smiling grey elephant waving its trunk in a sunny meadow, no scary elements, simple shapes, soft edges, warm lighting",
    },
    {
      id: 2,
      caption: "Ellie hears a duck quack!",
      imagePrompt:
        "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, a friendly elephant and a yellow duck by a pond, no scary elements, simple shapes, soft edges, warm lighting",
    },
    {
      id: 3,
      caption: "Moo says the happy cow!",
      imagePrompt:
        "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, a spotted cow in a green field with flowers, no scary elements, simple shapes, soft edges, warm lighting",
    },
    {
      id: 4,
      caption: "Every animal has a sound!",
      imagePrompt:
        "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, elephant duck and cow together with musical notes, no scary elements, simple shapes, soft edges, warm lighting",
    },
    {
      id: 5,
      caption: "Friends sing together! Hooray!",
      imagePrompt:
        "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, all animals singing happily together in sunshine, no scary elements, simple shapes, soft edges, warm lighting",
    },
  ],
};

export const MOCK_OPENING_SCENE_RESPONSE = {
  caption: "Ellie finds a rainbow!",
  imagePrompt:
    "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, a smiling elephant discovering a rainbow, no scary elements, simple shapes, soft edges, warm lighting",
  choices: [
    {
      id: "a",
      caption: "Touch the red",
      imagePrompt:
        "Cute watercolour cartoon, child-friendly, bright colours, elephant touching a red stripe of rainbow, no scary elements",
    },
    {
      id: "b",
      caption: "Chase the blue",
      imagePrompt:
        "Cute watercolour cartoon, child-friendly, bright colours, elephant chasing a blue butterfly, no scary elements",
    },
  ],
};

export const MOCK_NEXT_SCENE_RESPONSE = {
  caption: "Ellie paints with red!",
  imagePrompt:
    "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, elephant painting with red paint, no scary elements, warm lighting",
  choices: [
    {
      id: "a",
      caption: "Mix with yellow",
      imagePrompt:
        "Cute watercolour cartoon, child-friendly, bright colours, elephant mixing red and yellow paint, no scary elements",
    },
    {
      id: "b",
      caption: "Paint a flower",
      imagePrompt:
        "Cute watercolour cartoon, child-friendly, bright colours, elephant painting a red flower, no scary elements",
    },
  ],
};

export const MOCK_FINAL_SCENE_RESPONSE = {
  caption: "Ellie loves all the colours!",
  imagePrompt:
    "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old, happy elephant surrounded by colourful paintings, no scary elements, warm lighting",
};
