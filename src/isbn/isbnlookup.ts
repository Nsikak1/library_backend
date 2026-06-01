import axios from 'axios';
import { GoogleResponse } from 'src/types/google-response';
import {
  OpenLibBook,
  OpenLibIsbnResponse,
  OpenLibJsonResponse,
} from 'src/types/openLib-response';
import { isbnReturn, IsbnReturnObject } from 'src/types/isbnReturnObject';
export async function googleBooksLookup(
  isbn: string,
): Promise<isbnReturn | undefined> {
  const key = '&key=AIzaSyCv0BU4YAgzT-UiWGDe5VBMIuup_6pxY-Y';
  const res = await axios.get(
    `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn + key}`,
  );
  const googleBooksDetails = (await res.data) as GoogleResponse;

  if (!googleBooksDetails.items || googleBooksDetails.items.length === 0) {
    return;
  }
  const item = googleBooksDetails?.items?.[0].volumeInfo;
  console.log('used  google books api: ', item);

  const isbnDetails: Partial<IsbnReturnObject> = {
    isbn: item.industryIdentifiers
      .find((data) => data.type === 'ISBN_13')
      ?.identifier.toString(),
    isbn10: item.industryIdentifiers
      .find((data) => data.type === 'ISBN_10')
      ?.identifier.toString(),
    book_name: item.title,
    book_type: item.categories.join(', '),
    author: item.authors?.join(', '),
    published: item.publishedDate,
    num_of_pages: item.pageCount,
    description: item.description,
    image_link: {
      small: item.imageLinks?.smallThumbnail || item.imageLinks?.thumbnail,
      large: item.imageLinks?.thumbnail || item.imageLinks?.smallThumbnail,
    },
    language: item.language,
  };
  return ['google', isbnDetails];
}

// Fetch ISBN details from Open Library API
export async function openLibLookup(
  isbn: string,
): Promise<isbnReturn | undefined> {
  const headers = {
    'User-Agent': 'Library-stock (christophernsikak1@gmail.com)',
  };
  const res = await axios.get(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
    { headers },
  );
  const isbnReturn = res.data as OpenLibJsonResponse;
  console.log('used OpenLibAPI: ', isbnReturn);
  const isbnResponse = isbnReturn[`ISBN:${isbn}`] as OpenLibBook;
  if (!isbnResponse) {
    return;
  }
  const isbnDetails: Partial<IsbnReturnObject> = {
    accession: '',
    book_name: isbnResponse.title,
    isbn: Object.keys(isbnReturn)[0].replace('ISBN:', ''),
    book_type: isbnResponse.subjects[0].name,
    author: isbnResponse.authors[0].name,
    published: isbnResponse.publish_date,
    num_of_pages: isbnResponse.number_of_pages,
    image_link: {
      small: isbnResponse?.cover?.small,
      large: isbnResponse.cover?.medium || isbnResponse.cover?.large,
    },
    language:
      isbnResponse?.languages?.[0]?.key.replace('/languages/', '') || 'english',
  };

  return ['openLib', isbnDetails];
}

export async function openLibIsbn(
  isbn: string,
): Promise<isbnReturn | undefined> {
  const headers = {
    'User-Agent': 'Library-stock (christophernsikak1@gmail.com)',
  };
  const res = await axios.get(`https://openlibrary.org/isbn/${isbn}`, {
    headers,
  });
  const isbnResponse = res.data as OpenLibIsbnResponse;
  console.log('used OpenLibAPI: ', isbnResponse);
  const isbnDetails: Partial<IsbnReturnObject> = {
    accession: '',
    book_name: isbnResponse.title,
    isbn: isbnResponse.isbn_13?.[0] || isbnResponse.isbn_10?.[0],
    author: isbnResponse.author?.[0],
    published: isbnResponse.publish_date,
    num_of_pages: isbnResponse.number_of_pages,
    language: isbnResponse.languages?.[0]?.key || 'english',
  };
  return ['openLibIsbn', isbnDetails];
}

// export async function searchIsbnDbWebsite(
//   isbn: string,
// ): Promise<isbnReturn | null> {
//   // const proxyUrl = 'https://corsproxy.io/?';
//   const targetUrl = `https://isbnsearch.org/search?s=${isbn}`;
//   const targetBaseUrl = `https://isbnsearch.org`;
//   console.log('Searching With isbndb');

//   try {
//     // chromium.use(StealthPlugin());
//     // const browser = await chromium.launch({ headless: true });
//     // const page = await browser.newPage();

//     // // Optional: stealth mode
//     // await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });

//     // await page.goto(targetUrl);
//     // let html = await page.content();

//     // await browser.close();

//     patch(puppeteer); // patches detection vectors

//     const browser = await puppeteer.launch({ headless: true });
//     const page = await browser.newPage();

//     await page.goto(targetUrl, {
//       waitUntil: 'networkidle2',
//     });

//     let html = await page.content();
//     await browser.close();

//     // console.log(html);
//     console.log('Html: ', html);

//     const { DOMParser } = new JSDOM().window;
//     let parser = new DOMParser();
//     let doc = parser.parseFromString(html, 'text/html');
//     console.log('doc: ', doc.textContent);

//     const link = doc
//       .querySelector('#searchresults')
//       ?.querySelector('a') as HTMLAnchorElement;

//     console.log('Link: ', link.href);

//     if (link) {
//       const linkUrl = new URL(targetBaseUrl + link.href);

//       console.log('href: ', linkUrl);
//       console.log('href: ', linkUrl.toString());

//       const response = await axios.get(linkUrl.toString(), {
//         responseType: 'text',
//       });
//       html = (await response.data) as string;
//       parser = new DOMParser();
//       doc = parser.parseFromString(html, 'text/html');
//     }

//     const container = doc.querySelector('.bookinfo');
//     const image = doc.querySelector('.image img') as HTMLImageElement;
//     console.log('Image tag: ', image);

//     const imgLink = image.src;

//     const obj = {
//       cover: {
//         large: imgLink,
//       },
//     };
//     if (!container) {
//       console.error('Book info container not found');
//       return null;
//     }
//     const textArr = container.textContent
//       ?.trim()
//       .split('\n')
//       .map((e) => e.trim());

//     const isbnSearchResult = parseIsbnDbWebsite(textArr);
//     return ['isbndb', { ...isbnSearchResult, ...obj }];
//   } catch (error) {
//     console.error('Error fetching ISBN:', error);
//     return null;
//   }
// }

// function parseIsbnDbWebsite(htmlString: string[]) {
//   const isbnDetails: Partial<IsbnReturnObject> = {
//     book_name: '',
//     isbn: '',
//     isbn10: '',
//     author: '',
//     published: '',
//   };
//   htmlString.forEach((curr, index) => {
//     if (index === 0) {
//       isbnDetails.book_name = curr.trim();
//     } else if (curr.startsWith('ISBN-13:')) {
//       isbnDetails.isbn = curr.replace('ISBN-13:', '').trim();
//     } else if (curr.startsWith('ISBN-10:')) {
//       isbnDetails.isbn10 = curr.replace('ISBN-10:', '').trim();
//     } else if (curr.startsWith('Author:')) {
//       isbnDetails.author = curr.replace('Author:', '').trim();
//     } else if (curr.startsWith('Published:')) {
//       isbnDetails.published = curr.replace('Published:', '').trim();
//     }
//   });
//   console.log('Parsed Result: ', isbnDetails);

//   return isbnDetails;
// }

export async function searchAllIsbnSource(isbn: string) {
  const AllSourceResult = await Promise.allSettled([
    googleBooksLookup(isbn),
    openLibLookup(isbn),
    openLibIsbn(isbn),
  ]);

  console.log('Array1: ', AllSourceResult[0]);
  console.log('Array2: ', AllSourceResult[1]);
  console.log('Array3: ', AllSourceResult[2]);

  // const retrievedIsbn = searchIsbnDbWebsite(isbn);
}

// const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// async function fetchWithStealth(url: string): Promise<string | undefined> {
//   const userAgents = [
//     'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
//     'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
//   ];

//   try {
//     await sleep(Math.floor(Math.random() * 2000) + 1000); // Random delay

//     const response = await axios.get(url, {
//       headers: {
//         'User-Agent':
//           'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
//         Accept:
//           'text/html,application/xhtml+xml,application/xhtml;q=0.9,image/avif,image/webp,*/*;q=0.8',
//         'Accept-Language': 'en-US,en;q=0.9',
//         'Accept-Encoding': 'gzip, deflate, br',
//         Referer: 'https://www.google.com/',
//         'Cache-Control': 'no-cache',
//         Connection: 'keep-alive',
//         'Upgrade-Insecure-Requests': '1',
//       },
//       responseType: 'text',
//     });
//     return response.data as string;
//   } catch (error) {
//     console.error('Request failed:', error);
//   }
// }
