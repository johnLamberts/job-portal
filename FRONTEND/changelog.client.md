# Changelog - Client

# Deployment every Thursday 2:00pm

## 2025-09-25 [JC]

#### Video Ads

- Fixed validation error when uploading 30-second videos
- Added validation for video resolution
- Added validation for aspect ratio
- Added loading indicator when displaying video banner
- Fixed issue with credit deduction
- Improved performance by reducing lag when loading video ads
- Removed .AVI, .MP4, and .MKV

#### Banner Ads

- Added loading indicator when creating a banner

#### Job Posting

- Changed expiration date format to `MMM dd, yyyy`
- Added validation of salary range
- Added negotiable when salary is 0 or empty in included in hiring companies and job openings

#### Dashboard

- Updated dashboard loading screen

## 2025-09-26 [JC]

#### Banner Ad

- Changed list of banner layout

## 2025-09-30 [JC]

### Credits

- Changed processing deduction of credits in Job Ad, Video Ad, Banner Ad and Scout Email
- Added logs in deducting credits

## Video Ad

- Changed list of video layout
- Added display view count

## 2025-09-30 [Jason]

### Sub Account

- Added list of access to column Module Access on Sub Account module
- Fixed default module access for sub accounts. Exclude Adevertising Credits
- Fixed the issue where sub-account users must not able to access Sub Account module

### Unverified client

- Fixed the design of the unverified pop-up modal. New: Dimmed the background of the clicked page while showing the modal.

### Create Job Posting

- Fixed the issue where the column Expiration Date displays the same record as Date Posted

## 2025-09-30 [Mean]

#### Job Posting

- Use same time format as 'Posted Time' in the admin for the 'Working Time (From -To)' field to enable proper time selection
- Update place holder default sentence
- Added pagination for Active and Expired Job Ad
- Apply loading format same in the admin side for the Datatable component.

#### Credits & Memberships

- Order by add to cart items

#### Scout Applicant

- Added Basic Editor for the formatting of details

## 2025-10-01 [JC]

#### Account Verification

- Added additional valid format for downloading document (.png, .jpg and .jpeg)
- Added instruction/guidelines for uploading
- Removed .xlsx and .xls uploading document
- Fixed displaying error message with valid formats after clicking submit

#### Registration

- Fixed displaying of raw HTML tags
- Fixed align between text and button in cover photo
- Changed Company Foreign Name and Company Address Name to optional
- Fixed displaying error message when saving

#### Sub Accounts

- Fixed displaying of firstname and lastname
- Changed order of list of pages
- Changed Account Verification, Sub Accounts and Company Profile to non-default

#### Video Ad

- Fixed displaying 0 in pagination

#### Video Ad

- Fixed displaying 0 in pagination

## 2025-10-01 [Mean]

#### Scout Applicant

- add paginated response

#### ClientRoutes

- add another validation to upon showing of unverified card upon refresh

#### ScoutAdvancedSearchDialog

- add overflow-auto for zoom out

## 2025-10-02 [JC]

#### Jobs

- Added "salary is negotiable" when viewing in Hiring companies on Applicant/Landing Page

## 2025-10-06 [JC]

#### Banner Ad

- Refactor delete pop-up (reusable)
- Added loading when deleting banner

#### Sidebar

- Added company foreign name
- Adjusted margin

#### Profile

- Added company foreign name
- Added comapny foreign address
- Added pin icon for foreign address

#### Registration

- Added preview of company foreign name
- Added preview of company foreign address
- Added pin icon for foreign address

#### 2025-10-02 [Mean]

#### Credits and Membership

- fixed formatting of transaction Date & add local storage for pagination
- fixed pagination resizing
- fixed ordering of orders, add fetching of total credits without pagination
- add total remaining credits
- update date format for transaction date
- use base price for the order summary amount upon download

#### Orders

- fixed pagination upon changing page size then add local storage to maintain pagination when viewing orders

#### 2025-10-03 [Mean]

#### Video Ads

- Add creation of thumbnails and fetching

#### Applied Applicants

- add basic editor for About Me

## 2025-10-07 [JC]

#### Jobs

- Added 2 buttons Buy Package and Job Advertisement

#### Banner Ad

- Added create banner button if list of banners is empty
- Added loader when fetching list of banner ad
- Fixed real time soft deletion

#### Video Ad

- Added loader when fetching list of video ad
- Fixed bin path ffmpeg for thumbnail

## 2025-10-08 [JC]

#### Job

- Added validation for 0 job ad credits pop-up get a quote/advertise with us

#### Scout Email

- Added validation for 0 job ad credits pop-up get a quote/advertise with us

## 2025-10-08 [Mean]

#### Sub Account

- Added sub account change password

## 2025-10-09 [JC]

#### Sub Account

- Removed password input field when creating sub account
- Added list of password validations in create sub account
- Fixed error response message

#### Credits

- Fixed crashing website when loading to Credits and Comsumptions

#### Limited Time Offer

- Fixed 0 price when purchase via paypal
- Fixed computation of total price

#### Active Jobs

- Fixed viewing of expiration Date

#### Banner Ad

- Change button layout edit, delete and repost

#### Video Ad

- Change button layout edit, delete and repost

#### Free trial

- Fixed expiration date for computing Total Active Credits
- Fixed displaying free trial packge in My Credits

## 2025-10-10 [Mean]

#### Scout Applicant History

- Add profile photo for interested applicants
- Add notification for scouted applicant
- fixed displaying of skills upon viewing applicant information
- Add saving of action in scout applicant history

## 2025-10-10 [Json]

#### Create Job Post

- Add "linkProps" in BasicTextEditor component to remove auto detect of links upon typing on the Rich Textbox### Banner Ad

- Added slots in calendar

## 2025-10-10 [JC]

#### Banner Ad

- Added Calendar Slots

#### Modules

- Fixed pop-up how to verify pop-up on default pages

#### Limited Time offer

- Fixed computation with membership discount

## 2025-10-10 [JC]

#### Posted Jobs

- Fixed edit response message
- Fixed salary range validation
- Removed unnecessary error message on salary range

#### Saved Jobs

- Added getting credits of scout email
- Fixed rendering raw html tags
- Fixed getting count of candidates when sending email
- Removed placeholder when creating email
- Added deduction credits when sending email is success
- Fixed getting error message
- Added loading when sending email

#### Scout Applicant

- Added loading when sending email

## 2025-10-13 [JC]

#### Scout Applicant

- Added masking/hide details of applicant when not yet interested
- Added placeholder profile image when not yet intereset
-

#### Banner Ad

- Fixed scheduled

## 2025-10-13 [Mean]

#### Banner Ad

- Add GetAQouteFormDialog upon clicking Buy Credits in propmt message for 0 credits

#### Video Ad

- Add GetAQouteFormDialog upon clicking Buy Credits in propmt message for 0 credits

#### Scout Applicant

- Add GetAQouteFormDialog upon clicking Buy Credits in propmt message for 0 credits
- filter scouted applicants by company Id

#### Create Job

- Add GetAQouteFormDialog upon clicking Buy Credits in propmt message for 0 credits

## 2025-10-14 [JC]

#### Orders

- Changed loading message
- Added dismiss loading when success or failed

## Logout

- Auto logout when client is suspended

## 2025-10-14 [Mean]

#### Account Verification

- Added uploading of documents for Abroad Clients

#### Client Profile

- Add basic editor for the formatting of details

## 2025-10-15 [Mean]

#### Scout Applicant

- add emailconfirmed for filtering scout applicant

## 2025-10-15 [JC]

#### Scout Applicant

- Added masking of data in advance search/search
- Changed masking of image whether interested or not
- Fixed schedule email
- Added condition if schedule email or not

## 2025-10-16 [Mean]

#### Account Verification

- modify add button and add new remove button

#### Page Authorization

- Update sub-account authorization automatically when the main account is updated.

#### Scout Applicant

- add new filters

## 2025-10-16 [JC]

#### Scout Applicant

- Changed process of sending email

#### Scout History

- Added input date time for scheduled email

## 2025-10-17 [JC]

#### Scout Applicant

- Changed process for getting data

## 2025-10-18 [JC]

#### Saved Jobs

- Changed process for getting data
- Added when saved and interested goes to applied

#### Banner Ad

- Update calendar slot when deleted a banner

## 2025-10-20 [JC]

#### Scout Applicant

- Added 6 month deletion of scouted applicants
- Fixed date time when schedule resending
- Fixed saved jobs transferred to applied jobs when interested

## 2025-10-22 [Mean]

#### Scout Applicant

- fixed advanced filtering

#### Banner Ad

- adding of uploading thumbnail

## 2025-10-23 [Mean]

#### Expired Job

- Add back button for repost

#### Video Ad

- convert thumbnail into webp
- adding validation for dimension

## 2025-10-23 [JC]

#### Banner Ad

- Fixed filter getting banners for sub account

#### Dashboard

- Removed trending

#### Accessing module

- Fixed accessing Choose your plan

## 2025-10-24 [Json]

#### Premium Membership

- Fixed issue on buttons Subscription having a disabled state
- Fixed PayPal functionality for when accessing checkout page for subscription
- Added new modal after successful PayPal subscription
- Added loading indicator when displaying video banner
- Add a validation for upgrade or downgrade selection if client has current active subscription plan

#### App Side Bar/ Menu List

- Fixed the state of the Premium Subscription label upon successful change of subscription

#### Credits And Membership

- Add functionality for Change Plan button
- Fixed functionality of Cancel button for Manual Subscription
- Fixed functionality of Cancel button for PayPal Subscription
- Fixed data displayed on Premium Membership Subscription list
- Fixed data upon viewing of View Orders
- Added alert modal for buttons Cancel and Change Plan
- Added routing mechanism on Change Plan button where upon clicked it will redirect to Premium Subscription

## 2025-10-25 [Json]

#### Banner Ad

- Added notification for banner expiration and expired
- Added filter for sub account and main account filteration
- Fixed duplication of notification

#### Video Ad

- Added notification for video expiration and expired
- Added filter for sub account and main account filteration
- Fixed duplication of notification
- Fixed unknown error prompt
- Added checking of video file size before posting
- Added checking of thumbnail filze size before posting

## 2025-10-25 [Mean]

#### Sub Account

- fixed update subaccount

#### Dashboard

- add applicantview chart

#### Sub Account login

- updating My Profile to subaccount username when subaccount log in

## 10-25-27 [JC]

- Added notification for job expired
- Added filter for sub account and main account filteration
- Fixed duplication of notification

## 2025-10-28 [Mean]

#### Job Post

- updating of time

#### Limited time offer

- add no package display

## 2025-10-29 [Mean]

#### Job Post

- modify working time

#### Account verification

- add validation for accept abroad documents
- add direct accept or reject buttons from verifyclientinfoabroad component
