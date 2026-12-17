const{test,expect} = require('@playwright/test');

test('Assignment-5 ',async({page})=>{

const mockEvents=[

    {id:1, title:"Hyd tech confernce", category:'Conference', city:'Hyderabad', price:'100', availableSeats:'120'},
    {id:2, title:"Dilli festival ", category:'Festival', city:'Delhi', price:'600', availableSeats:'100'},
    {id:3, title:"mumbai concert", category:'Concert', city:'Mumbai', price:'100', availableSeats:'190'},
    {id:4, title:"Bangalore workshop  ", category:'workshop', city:'Bangalore', price:'800', availableSeats:'200'}

]

await page.goto("https://eventhub.rahulshettyacademy.com/");
await page.getByPlaceholder('you@email.com').fill("");
await page.locator("[type='password']").fill("");
await page.getByRole('button',{name:'Sign In'}).click();

// await page.route('**/api/events?*',async route =>{

//     await route.fulfill({json:{success:true,data:mockEvents}});
// })

await page.route('**/api/events*', async route =>{
    const url= new URL(route.request().url())
    const search = url.searchParams.get('search')?.toLowerCase()||'';
    const category = url.searchParams.get('category') || '';
    const city = url.searchParams.get('city') || '';

   const filteredEvents= mockEvents.filter(event =>{const matchesSearch = !search || event.title.toLowerCase().includes(search);

const matchesCategory = !category || event.category === category;

const matchesCity = !city || event.city === city;

return matchesSearch && matchesCategory && matchesCity;

});
await route.fulfill({ json: { success: true, data: filteredEvents } })
});



await page.getByTestId('nav-events').click();


//Open Events and confirm the Upcoming Events heading is visible.
await expect(page.getByText("Upcoming Events")).toBeVisible();

//Confirm exactly four event cards appear, all four mocked titles are visible, and the live title World Tech Summit does not appear.
const cards=page.getByTestId("event-card")
await expect(cards).toHaveCount(4);

for(const e of mockEvents)
{
    await expect(page.getByRole('heading',{name:e.title})).toBeVisible();

}

await expect(page.getByRole("heading",{name:'World Tech Summit'})).toHaveCount(0);

//Confirm each card shows price and seat availability from the mock dataset, and that title / Book Now links point at the matching mocked event id.

for(let i=0;i<mockEvents.length;i++ )
{
    console.log("price "+cards.nth(i).locator("p").textContent());
    await expect(cards.nth(i).locator("p")).toHaveText("$"+mockEvents[i].price);
   const seatAvailabilityText= mockEvents[i].availableSeats+" seats available";
   console.log("seat "+ await cards.nth(i).locator("xpath=.//p/following-sibling::span").textContent());
   const uiSeatCount=await cards.nth(i).locator("xpath=.//p/following-sibling::span").textContent();

    expect(uiSeatCount).toBe(seatAvailabilityText);

}

//7.Filter with the Hyderabad conference keyword, category Conference, and city Hyderabad until exactly one card remains, then store that mock record.

await page.getByPlaceholder("Search events, venues…").fill("Hyd tech");
await page.locator('select').filter({hasText :"All Categories"}).selectOption("Conference");
await page.locator('select').filter({hasText:"All Cities"}).selectOption("Hyderabad");
await expect(page.getByTestId('event-card')).toHaveCount(1);
const storedEvent=mockEvents.find(e =>e.category==='Conference' && e.city==='Hyderabad');
expect(storedEvent).toBeDefined();

await page.route('**/api/events/285', async route => {
    await route.fulfill({ json: { success: true, data: storedEvent } });
});


//8.Open Book Now from the remaining card and confirm the detail page path, title, price, venue/city, and available seats match the stored mock record.
await page.route('**/api/events/*', async route => {
    await route.fulfill({ json: { success: true, data: storedEvent } });
});
await page.getByTestId("book-now-btn").click();

expect(page).toHaveURL("https://eventhub.rahulshettyacademy.com/events/"+storedEvent.id);
await expect (page.locator("h1")).toHaveText(storedEvent.title);
await expect(page.getByText('Price per ticket').locator('xpath=following-sibling::p')).toHaveText("$"+storedEvent.price);
await expect(page.getByText('City').locator('xpath=following-sibling::p')).toHaveText(storedEvent.city);

const seatsText= await page.getByText('Available').locator('xpath=following-sibling::p').textContent();
const seatCount=seatsText.split("/")[0].trim();
expect(seatCount).toBe(storedEvent.availableSeats);

//Confirm ticket quantity starts at 1, total equals the mock price for one ticket, then increase quantity to 2 and confirm the total becomes price × 2.

await expect(page.locator("#ticket-count")).toHaveText('1');
await expect(page.getByText("Total").locator("xpath=following-sibling::span")).toHaveText(`$${storedEvent.price}`);
await page.getByRole('button',{name:'+'}).click();
await expect(page.locator("#ticket-count")).toHaveText('2');
await expect(page.getByText("Total").locator("xpath=following-sibling::span")).toHaveText(`$${storedEvent.price*2}`);

page.pause();








});