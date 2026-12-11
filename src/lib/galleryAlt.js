// Descriptions for verified published photos with generic legacy labels.
const reviewedPhotos = {
  "a19b3d47-12a0-4b6b-83be-f7a7ce1f1cea.webp": ["CutPro Home Page", "Tree worker secured by ropes beside a partially cut trunk"],
  "a7f08096-1d74-4632-bab5-5bb7a708282b.webp": ["Crew trimming — tree1", "Tree worker beside a suspended section of trunk"],
  "6b20fb04-9376-40fa-bea0-07b9a68c7dc3.webp": ["Crew trimming — tree2", "Tree worker using a chainsaw on a large upright trunk"],
  "06a00607-b66a-4db5-900a-4699b43a790f.webp": ["Before and After 1", "Before and after views of a trimmed shade tree in front of a house"],
  "ee599b38-aa60-43db-a486-e8bb226699d2.webp": ["Team Photo", "Tree service crew gathered around a large stump in a yard"],
  "b8f95109-aa1e-442e-9297-1fb0f99c560b.webp": ["Tree Trimming After", "Palm tree crown after trimming, with the hanging dead fronds removed"],
  "918e3805-6825-4c15-92a0-d4a20cf251b2.webp": ["Tree Timming Before", "Palm tree before trimming, with dead fronds hanging below the crown"],
  "c046b300-e197-4789-a147-f9910f7c57cb.webp": ["Before and After 2", "Side-by-side views of a tree before and after trimming by a residential walkway"],
  "afe08c84-7e64-48ec-9bf2-4c5dbb24b0a1.webp": ["Before and After 3", "Side-by-side views of a leafy yard tree before and after pruning"],
  "4344c5ca-6c04-45bc-ae4c-eae58ebdeac5.webp": ["Stump Grinding", "Stump grinder cutting into a stump near ground level"],
  "afda2dfd-8586-434b-8cac-ef92e6bf1bd6.webp": ["CutPro Emergency Service", "Tree worker cutting fallen wood among branches and debris"],
};

export function galleryAltText(photo) {
  const filename = photo.public_url?.split("/").at(-1);
  const reviewed = reviewedPhotos[filename];
  return reviewed && reviewed[0] === photo.alt_text ? reviewed[1] : photo.alt_text;
}
