export function formatLabelInput(labels: { text: string }[]): string {
  return labels.map((label) => label.text).join("; ");
}

export function parseLabelInput(input: string): { text: string }[] {
  return input
    .split(";")
    .map((label) => label.trim())
    .filter((label) => label !== "")
    .map((label) => ({ text: label }));
}
