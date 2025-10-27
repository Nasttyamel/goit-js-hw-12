import iziToast from "izitoast";
import "izitoast/dist/css/iziToast.min.css";

import { getImagesByQuery } from "./js/pixabay-api.js"; 
import {
  createGallery,
  clearGallery,
  showLoader,
  hideLoader,
  smoothScrollByTwoCards,
} from "./js/render-functions.js";

const form = document.querySelector(".form");
const input = form.elements["search-text"];
const loadMoreBtn = document.getElementById("load-more");


let currentQuery = "";
let page = 1;
const perPage = 15;
let totalHits = 0;


function showLoadMore() {
  loadMoreBtn.hidden = false;
}
function hideLoadMore() {
  loadMoreBtn.hidden = true;
}
function disableLoadMore() {
  loadMoreBtn.disabled = true;
}
function enableLoadMore() {
  loadMoreBtn.disabled = false;
}

form.addEventListener("submit", onSearch);
loadMoreBtn.addEventListener("click", onLoadMore);

async function onSearch(e) {
  e.preventDefault();
  const newQuery = input.value.trim();

 
  hideLoadMore();

  if (!newQuery) {
    iziToast.warning({
      title: "Упс!",
      message: "Введіть пошукове слово.",
      position: "topRight",
    });
    return;
  }

  
  if (newQuery !== currentQuery) {
    currentQuery = newQuery;
    page = 1;
    totalHits = 0;
  }

  clearGallery();
  await fetchAndRender(); 
}

async function onLoadMore() {
  await fetchAndRender(true); 
}

async function fetchAndRender(isLoadMore = false) {
  try {
    disableLoadMore();
    showLoader();

    const data = await getImagesByQuery(currentQuery, page, perPage);

  
    totalHits = data.totalHits ?? 0;


    if ((!data.hits || data.hits.length === 0) && page === 1) {
      iziToast.info({
        message: "Sorry, there are no images matching your search query. Please try again!",
        position: "topRight",
      });
      hideLoadMore();
      return;
    }

  
    createGallery(data.hits);

  
    if (isLoadMore) {
      smoothScrollByTwoCards();
    }

  
    const shown = page * perPage; 
    const hasMore = shown < totalHits;

    if (hasMore) {
      showLoadMore();
      page += 1; 
    } else {
      hideLoadMore();
      
      iziToast.info({
        message: "We're sorry, but you've reached the end of search results.",
        position: "topRight",
      });
    }
  } catch (err) {
    iziToast.error({
      title: "Помилка",
      message: `Не вдалося завантажити зображення: ${err.message}`,
      position: "topRight",
    });
  } finally {
    hideLoader();
    enableLoadMore();
  }
}
