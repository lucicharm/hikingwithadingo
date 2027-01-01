const dialog = document.querySelector(".photo-dialog");
const imageContainer = dialog.querySelector(".photo-dialog-image");
const caption = dialog.querySelector(".photo-dialog-caption");
const navigation = dialog.querySelector(".photo-dialog-navigation");
const position = dialog.querySelector(".photo-position");
const announcement = dialog.querySelector(".photo-announcement");
const cover = document.querySelector(".trip .cover");
const gallery = [...document.querySelectorAll(".trip .gallery figure")];
const photoSource = (figure) => figure.querySelector(".photo-full img").getAttribute("src");
const matchingCover = gallery.find((figure) => photoSource(figure) === photoSource(cover));
const slides = matchingCover ? gallery : [cover, ...gallery];
let current = 0;

function showPhoto(index) {
  current = (index + slides.length) % slides.length;
  const figure = slides[current];
  const fullPicture = figure.querySelector(".photo-full picture, .photo-full img");
  const enlarged = fullPicture.cloneNode(true);
  for (const element of [enlarged, ...enlarged.querySelectorAll("source, img")]) {
    if (element.matches("source, img")) element.setAttribute("sizes", "100vw");
    if (element.matches("img")) element.loading = "eager";
  }
  imageContainer.replaceChildren(enlarged);
  const figureCaption = figure.querySelector("figcaption");
  caption.textContent = figureCaption?.textContent.trim() || "";
  caption.hidden = !caption.textContent;
  position.textContent = `${current + 1} / ${slides.length}`;
  announcement.textContent = `Photo ${current + 1} of ${slides.length}: ${figure.querySelector(".photo-full img").alt}`;
}

for (const figure of [cover, ...gallery]) {
  const image = figure.querySelector(".photo-full img");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "photo-view";
  button.setAttribute("aria-label", `View larger photo: ${image.alt}`);
  button.textContent = "View larger photo";
  figure.classList.add("photo-interactive");
  figure.append(button);

  button.addEventListener("click", () => {
    showPhoto(slides.indexOf(figure === cover && matchingCover ? matchingCover : figure));
    dialog.showModal();
  });
}

navigation.hidden = slides.length < 2;
dialog.querySelector(".photo-previous").addEventListener("click", () => showPhoto(current - 1));
dialog.querySelector(".photo-next").addEventListener("click", () => showPhoto(current + 1));
dialog.addEventListener("keydown", (event) => {
  if (slides.length < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(current + (event.key === "ArrowRight" ? 1 : -1));
  }
});
dialog.addEventListener("close", () => {
  if (!dialog.open) imageContainer.replaceChildren();
});
