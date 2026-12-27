# Inlet: let the destination tell the map where to park

TJ Jammalamadaka · Draft 1 · December 26, 2026

## The problem

When I drive into downtown Seattle, I don't know what parking will look like when I get there. I don't know if there's a garage or an open lot, what it costs, or whether it'll still be open when I leave. Most drivers I know have the same problem. So we pick the destination, follow the blue line to the front door, and figure out parking by circling.

Here's a concrete case. Benaroya Hall's Google listing says it has a paid parking garage. It doesn't say the garage is under the building, that the car entrance is on Second Avenue while the doors are on Third, or that event parking is $24 drive-up and $22 if you buy ahead. Seattle Symphony publishes all of that on its site. The listing's parking fields have no place to put it.

This isn't a small annoyance. INRIX's 2017 parking study estimated Seattle drivers spend 58 hours a year looking for parking. The number is old, but the problem it describes hasn't gone away.

## What already exists

I expected to be proposing something new. Most of the pieces already ship.

- **Business parking attributes.** Google Business Profile lets owners tick parking options: free or paid lot, free or paid street, free or paid garage, and valet. The listings I checked also show "On-site parking" and sometimes a line like "Usually difficult to find a space." Search results show Yelp offering "Validated parking" as a business feature, but I couldn't load Yelp to confirm it.
- **Parking difficulty.** Google has predicted parking difficulty since 2017, using a model trained partly on drivers circling near a destination.
- **Routing to parking.** Since 2024, Google Maps "destination guidance" highlights the building and its entrance, shows nearby parking lots, reminds you to save where you parked, and gives walking directions from your car to the door. Waze shows nearby parking with prices, lets you book about 30,000 locations through Flash, and routes you to the lot you pick. Apple Maps linked to SpotHero for paid parking at more than 8,000 locations when it launched in 2023.
- **Time to park.** In November 2026, an internal-only "TimeToPark" flag turned up in the iOS 27.3 beta. It measures time spent near a destination before parking plus the walk after. Apple seems to be measuring the same pain.

So "route me to a parking lot" is solved. What isn't solved is knowing **which** lot this destination's visitors should use, where its car entrance is, and what it'll cost them. The maps know garages. They don't know the relationship between a place and its parking.

## What I found

I checked this on December 26, 2026. Method and raw data are in the appendix.

**Google listings answer the wrong question.** I read the parking section of 21 popular downtown Seattle listings on December 26. All 21 had one, so the data isn't missing. But 14 of the 21 listed three or more options at once, 14 said "paid parking garage" without naming the garage, and none could say "validated." Four listed a free parking lot, and one of those, Uwajimaya, is really a pay lot with validation.

**The truth lives on the businesses' own websites.** For three of those places, I compared the listing to the place's own parking page:

| Place | Google listing says | The place's own site says |
|---|---|---|
| Benaroya Hall | Free parking lot, paid garage, paid lot, paid street | Garage under the hall, car entrance on Second Ave, doors on Third. Event rate $24 drive-up, $22 prepaid, valid 2 hours before to 1 hour after. 6'8" height limit. Garage hours not published |
| Seattle Central Library | Free parking lot, paid garage, paid lot, paid street | 143-stall underground garage, entrance on Spring St between Fourth and Fifth. First 20 minutes free, $15 for 1 to 2 hours, $7 after 5 PM. 6'6" height limit. Closes 9 PM weekdays, 7 PM weekends |
| Uwajimaya | Free parking lot, free street, on-site, paid lot, paid street | Pay lot, validated with purchase: spend $20 and get two free hours |

In all three cases, the business's own site says more than the listing can. None of it fits in a checkbox.

**Open map data is thin on the details drivers need.** In OpenStreetMap, downtown Seattle has 57 mapped parking garages. Only 23 have a car entrance mapped, only 12 list hours, and one lists a height limit. Google's own entrance data isn't public, so I can't measure it the same way. This is the open-data version of the gap.

**Street parking is the one part that's already well documented.** Seattle publishes time limits and occupancy for its paid street parking, one side of a block at a time. At noon on December 16, downtown had 589 of these paid block sides with 3,819 spaces, and 63% of them had a 2-hour limit. That matters if your dinner or show runs longer than two hours, and the city already publishes it.

## Who it's for

Anyone who worries about parking near where they're going: the cost, whether there's space, and whether it's convenient or open when they need it.

For v1, I'd narrow that to **drivers heading somewhere dense and unfamiliar for a visit with a set length**, like a show, a dinner reservation or an appointment downtown. That's where the gap between "there's paid parking" and "here's where to go" is widest, and where a wrong guess costs the most.

## The proposal

**Inlet lets a business declare its parking arrangement, and routes drivers to that arrangement's entrance.** The name means the way in: Inlet takes you to where cars turn in, not to the front door.

**For the business owner.** In the business profile, the owner adds one parking arrangement, two at most:

- **Facility:** pick it on the map. It can be their own lot, a specific nearby garage, or "street parking."
- **Relationship:** our own lot, validated, partner rate, shared lot, or nearest public garage.
- **Terms for customers,** in plain text with a structured price where possible. Examples: "2 free hours with a $20 purchase" or "event rate $24."
- **Car entrance:** drag a pin to where cars actually turn in, confirmed against Street View.
- **Facility hours and height limit,** separate from the business's own hours.
- **"Last confirmed" date,** shown to drivers.

**For the driver, before leaving.** The place card's parking row says "Garage under the building, enter on 2nd Ave, event rate $24" instead of a list of checkboxes. If the facility closes before a typical visit ends, it says so.

**For the driver, on the way.** When a place has a declared arrangement, navigation targets the car entrance, not the front door, and the ETA includes the walk. Google's existing destination guidance then takes over for the walk from the car to the door.

**Fallback.** No declaration means nothing changes. Drivers get today's nearby-parking suggestions.

### Getting businesses to fill it in

The hardest part is supply. Owners already leave plenty of profile fields generic. Two levers:

1. **Show owners the cost.** Google used an arrival-gap signal in its 2017 parking difficulty model. If it still computes one, it can be shown to the owner: "Visitors to your place spend about N extra minutes after arriving nearby. Tell them where to park." That's a reason to act that the owner hasn't seen before.
2. **Prefill from the business's own site.** Most of what's in the table above came from the businesses' own websites, though not every field is there (Uwajimaya's FAQ gives terms but no entrance street or lot hours). A language model can extract a draft of whatever the site has (facility, entrance street, terms, hours) for the owner to complete and confirm. The owner stays the source of truth. The model just removes the typing.

## Scope

**In v1:** one declared arrangement per place, the entrance pin, terms, facility hours and height, the place-card row, navigation to the entrance, the owner prompt, and website prefill.

**Not in v1:** real-time space availability, booking and payment (partners like Flash and SpotHero already own this), event-day overrides, street-parking time limits from city data, accessible-parking detail, and EV charging. Each is a fair v2 once the place-to-parking link exists.

**Why routing comes first.** I picked routing to the parking entrance as the first thing to ship, and it still is. But routing to "a nearby lot" already exists. What makes routing better is knowing the right facility and its real entrance, and only the business can supply that. So v1 is routing powered by the declaration.

## How I'd measure it

**Primary metric: arrival gap.** That's the extra minutes between when a driver would reach the destination by driving straight to the front door and when they actually walk in, counting circling, parking and walking. It's the pain itself, measured directly. Google used this signal as one input to its 2017 difficulty model, and Apple's TimeToPark flag measures nearly the same thing. I'd judge v1 on whether arrival gap drops for trips to places with a declared arrangement.

**Secondary metrics:**
- **Acceptance:** the share of guided trips that end parked at the declared facility.
- **Coverage:** the share of places in high-difficulty areas with a declaration.
- **Owner conversion:** the share of owners who complete a declaration after seeing the arrival-gap prompt.

**Guardrails:**
- "Wrong parking info" reports.
- Drivers who reach the declared entrance and then drive off to park somewhere else.
- ETA accuracy.
- Navigation completion.

**Experiment.** Randomize drivers, not businesses. Among navigation trips to places with a declaration, the treatment group gets entrance routing and the parking row, and the control group gets today's experience. Compare arrival gap. Separately, A/B test the wording of the owner prompt to see what drives declarations.

## Risks

- **Owners overstate their parking.** "Plenty of parking" is marketing. Mitigation: terms are structured where possible, drivers can report errors, and acceptance falling below a threshold drops the arrangement back to the fallback.
- **Terms go stale.** Validation programs end and rates change. Mitigation: show the "last confirmed" date, prompt owners to reconfirm every 90 days, and re-run the website prefill to catch changes.
- **A wrong entrance is worse than no entrance.** Mitigation: the pin needs Street View confirmation, and routing falls back to today's behavior if driver reports pile up.
- **The garage closes before the visit ends.** Mitigation: compare facility hours to the planned stay and warn the driver before they leave.
- **Shared buildings.** Malls like Westlake Center house many tenants over one garage. Mitigation: the arrangement can attach to the building and be inherited by its tenants.
- **Privacy.** Arrival gap uses aggregated location history, the same kind Google already uses for parking difficulty. Owners see only aggregate minutes.

## Open questions

1. Does Google's destination guidance already route to the correct garage entrance for places like Benaroya Hall? I couldn't check navigation from a desktop. Testing it on a phone is the next step, and it could shrink or sharpen the proposal.
2. Will small businesses fill this in, or only venues with their own garages? The 21 listings I checked are popular places, which likely have better data than a typical small business.
3. For v2, should the street-parking option use city data like Seattle's directly, given how city data formats differ from place to place?

## Appendix: method and sources

- **Google listing sample:** 21 downtown Seattle destinations, read from each Maps listing's About tab on Dec 26, 2026. Raw rows are in `data/google-listing-parking-sample.csv`. This is a convenience sample of well-known places, not random.
- **Prototype:** a clickable two-sided demo (driver and venue owner sharing one listing) is live at [tarang-tj.github.io/inlet](https://tarang-tj.github.io/inlet/) (source in this repo). Street direction for the route (2nd Ave one-way southbound) is from OpenStreetMap, checked Dec 27, 2026.
- **Ground truth:** [Seattle Symphony parking](https://seattlesymphony.org/planyourvisit/directions/park), [Seattle Public Library, Central Library parking](https://www.spl.org/hours-and-locations/central-library/central-library-highlights/central-library-parking), [Uwajimaya FAQ](https://www.uwajimaya.com/faq/).
- **OpenStreetMap:** Overpass snapshot taken 2026-12-27 06:23 UTC (that's Dec 26 in Seattle) for the downtown core box (47.598 to 47.6205 N, 122.345 to 122.326 W). An entrance counts if a `parking_entrance` node sits within 25 m of a garage's outline, or within 50 m of a garage mapped as a single point. At 25 m for every garage the count is 21 of 57, and at 0 m it's 14. Data: `data/osm-downtown-parking.json`, script `scripts/osm-parking-coverage.py`.
- **Seattle street parking:** [SDOT Paid Parking Occupancy, last 30 days](https://data.seattle.gov/Transportation/Paid-Parking-Occupancy-Last-30-Days-/xkas-9n43/about_data), noon on 2026-12-16 (the 12:00 and 12:01 rows give identical counts), Commercial Core, Denny Triangle, Belltown, Pioneer Square and Chinatown/ID. Data: `data/seattle-paid-2026-12-16-1200.json`.
- **Existing products:**
  - [Google Business Profile parking attributes](https://www.seroundtable.com/google-business-profiles-parking-attributes-36309.html)
  - [Google Places API parkingOptions](https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places)
  - [Google Research, parking difficulty, 2017](https://research.google/blog/using-machine-learning-to-predict-parking-difficulty/)
  - [Google Maps destination guidance, July 2024](https://blog.google/products-and-platforms/products/maps/maps-waze-new-features-information-on-the-go/)
  - [Google Maps arrival guidance update, Oct 2024](https://blog.google/products-and-platforms/products/maps/gemini-google-maps-navigation-updates/)
  - [Waze book parking help](https://support.google.com/waze/answer/15113600?hl=en)
  - [Flash/ParkWhiz in Waze](https://www.flashparking.com/news/flash-puts-parking-on-the-map-with-google-search-google-maps-and-now-waze/)
  - [Apple Maps and SpotHero, 2023](https://www.macrumors.com/2023/01/09/apple-maps-parking-feature-spothero/)
  - [Apple TimeToPark flag, Nov 2026](https://www.macrumors.com/2026/11/10/apple-maps-factor-parking-into-arrival-time/)
  - [Yelp business attributes](https://business.yelp.com/resources/articles/the-most-popular-business-attributes-on-yelp-in-2023/?domain=local-business)
- **Cost of searching:** [INRIX Parking Pain study, 2017](https://inrix.com/press-releases/parking-pain-us/)
