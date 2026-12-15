const {test,expect} = require('@playwright/test');

test('assignment-4',async({page})=>{

const loginEmail=process.env.EVENTHUB_EMAIL;
const loginPassword=process.env.EVENTHUB_PASSWORD;
if (!loginEmail || !loginPassword) {
    throw new Error('Set EVENTHUB_EMAIL and EVENTHUB_PASSWORD to run this test.');
}

const eventLink=page.getByTestId("nav-events");
const eventSearchBox=page.getByPlaceholder("Search events, venues…");
const bookNowBT= page.getByText("Book Now");
const userNameTB=page.locator("#customerName");
const passwordTB=page.getByTestId("customer-email");
const phoneTB=page.getByRole('textbox',{name:'Phone'});
const confirmBookingBT=page.getByRole('button',{name:'Confirm Booking'});

//Sign in and create a first booking by filtering for Conference events in Hyderabad with search text World, selecting quantity 1, and completing checkout with deterministic customer details.
await page.goto("https://eventhub.rahulshettyacademy.com");
await page.getByPlaceholder("you@email.com").fill(loginEmail);
await page.locator("#password").fill(loginPassword);
await page.locator("#login-btn").click();

await eventLink.click();
await eventSearchBox.fill("world");
await expect(page.getByTestId("event-card")).toHaveCount(1);

await bookNowBT.click();

await userNameTB.fill("testworld");
await passwordTB.fill("test@gmail.com");
await phoneTB.fill("1234567890");


const firstResponsePromise = page.waitForResponse(res =>
    res.url().includes("https://api.eventhub.rahulshettyacademy.com/api/bookings")&&
    res.request().method()==='POST' &&
    res.status()===201);

    await confirmBookingBT.click();
    const firstResponse = await firstResponsePromise;
    const firstRequestPayload= firstResponse.request().postDataJSON();
    const firstResponsePayload = await firstResponse.json();
    console.log(firstRequestPayload);

     console.log(firstResponsePayload);



//Confirm the first event title is World Tech Summit, the booking reference is non-empty, and the ticket count is 1
//Capture the returned event title, booking reference, ticket count, total text, and customer email from that first booking.

await expect(page.getByText("Booking Confirmed!")).toBeVisible();
console.log("booking refernce : " +await page.locator(".booking-ref").textContent());
console .log("ticket count : "+await page.getByText('Tickets',{exact:true}).locator('xpath=following-sibling::span').textContent());

await page.getByRole('Button',{name:'View My Bookings'}).click();
await expect(page.getByRole('heading',{name:'My Bookings'})).toBeVisible();
await expect(page.getByTestId('booking-card').first().getByRole('heading')).toHaveText('World Tech Summit');
expect(await page.getByTestId('booking-card').first().locator('.booking-ref').textContent()).not.toBeNull();
await expect(page.getByTestId('booking-card').first()).toContainText('1 ticket');



//Return to the Events catalog and create a second booking by filtering for Festival events in Delhi with search text Dilli and quantity 2.


await eventLink.click();
await eventSearchBox.fill('Dilli');
await expect(page.getByTestId("event-card")).toHaveCount(1);
await bookNowBT.click();
await page.getByRole('button',{name :'+'}).click();


await userNameTB.fill("testDilli");
await passwordTB.fill("test@gmail.com");
await phoneTB.fill("1234567890");

//Capture the second booking payload and confirm its reference and event title differ from the first booking, with ticket count 2.

const SecondResponsePromise = page.waitForResponse(res =>
    res.url().includes("https://api.eventhub.rahulshettyacademy.com/api/bookings")&&
    res.request().method()==='POST' &&
    res.status()===201);

    await confirmBookingBT.click();
    const secondResponse = await SecondResponsePromise;
    const secondRequestPayload= secondResponse.request().postDataJSON();
    const secondResponsePayload = await secondResponse.json();
    console.log(secondRequestPayload);

     console.log(secondResponsePayload);


expect(firstResponsePayload.data.bookingRef).not.toBe(secondResponsePayload.data.bookingRef);
expect(firstResponsePayload.data.event.title).not.toBe(secondResponsePayload.data.event.title);
expect(secondResponsePayload.data.quantity).toBe(2);




const firstCard=page.getByTestId('booking-card').filter({hasText :'World Tech Summit'});
const secondCard=page.getByTestId('booking-card').filter({hasText :'Dilli Diwali Mela'});

await page.getByTestId("nav-bookings").click();

await expect(firstCard).toBeVisible();
await expect(secondCard).toBeVisible();

await expect(firstCard).toContainText('confirmed');
await expect(secondCard).toContainText('confirmed');
page.pause();


// On each card, confirm event title, ticket count text, and total text match the stored booking payload for that reference.

expect(firstResponsePayload.data.event.title).toBe(await firstCard.locator('h3').textContent());
expect(secondResponsePayload.data.event.title).toBe(await secondCard.locator('h3').textContent());

expect(firstCard).toContainText(firstResponsePayload.data.quantity+" ticket");
expect(secondCard).toContainText(secondResponsePayload.data.quantity+" ticket");

//9-Open the first booking’s detail page from its matched card and confirm breadcrumb or header reference, main event title, customer email, payment summary tickets/total, and a numeric booking id.

await firstCard.getByText('View Details').click();
await expect(page.getByText("Event Details")).toBeVisible();
const breadCrumb=page.locator("nav").locator(".font-mono");
await expect(breadCrumb).toHaveText(firstResponsePayload.data.bookingRef);

await expect(
  page.getByText('Event', { exact: true }).locator('xpath=following-sibling::span')
).toHaveText(firstResponsePayload.data.event.title);

await expect(
  page.getByText('Email', { exact: true }).locator('xpath=following-sibling::span')
).toHaveText(firstResponsePayload.data.customerEmail);

await expect(
  page.getByText('Tickets', { exact: true }).locator('xpath=following-sibling::span')
).toHaveText(String(firstResponsePayload.data.quantity));
await expect(
  page.getByText('Booking ID', { exact: true }).locator('xpath=following-sibling::span')
).toHaveText(`#${firstResponsePayload.data.id}`);
})
