# Changelog

## 2025-09-30 [Reniel]

#### MyIncome

- Add validation to make the annual summary dynamically based on filtered month year
- Fixed advance search purchase item sizing upon overflow selection

#### Hiring Companies, Recruitment Firm, Verified and Unverified Applicant

- Fixed bulk email to not limit recipients based on row display

#### Voucher and Promocode

- Add additional set of validation to get active and inactive (Via promostock and purchase limit)
- Fixed Applying promocode upon checking out of an item (Client Side)
- FIxed displaying of voucher / getting list of those active voucher (Client Side)

#### Premium Members

- Fixed untallied summary vs actual data
- Fixed actual data retrieving (Some data didn't reflect/get)

#### User Master

- Set password range of character (8 - 16)
- Get all position available based on isDeleted tagging not status

#### Position Master

- Remove the enable of status

## 2025-10-1 [Reniel]

#### Chat / Messages

- Fixed overlapping of message content
- Adjust layout of Client (fitting of main content)

#### Terms and Condition

- Limit the module per language

#### Admin Session Expiry

- Set the session expiry as 30mins as is

## 2025-10-2 [Reniel]

#### Customized Package

- Adjust UI
- Supply data to orders and invoice upon creating new customize package

#### MyIncome

- Include customize package data

## 2025-10-3 [Reniel]

#### Verified and unverified Applicant

- Fixed generation of excel (change process backend)

## 2025-10-6 [Reniel]

#### MyIncome

- Sigle Purchase (Distribution of discount per item)
- Fixed preview (Calculation of Tax, Grand Total and Discount )
- Adjust Summary computation

#### Invoice

- Fixed ordering/sorting Issue

#### Session Expiry Handling

- Show warning dialog once session will going to expire (5s)
- Auto log out

#### Hiring Companies

- Aligned UI once expired, suspended and Active (Banner, Video and posted Jobs)

#### User Master

- Update password guidelines

## 2025-10-7 [Reniel]

#### Add Manual Membership function

- Send email (billing to the client)
- Supply data to invoice (Automatically Paid)
- Supply data to MyIncome
- Auto calculation of price base on membership and other features(discount and tax)
- fixed validity per membership

#### Invoice

- Generate different template per Single, Package, Custom and Membership
- Include Manual Membership

#### MyIncome

- Include Manual Membership and custom package in the computation (Both summary and Individual Records)
- Ongoing to include the paypal membership

## 2025-10-8 [Reniel]

#### Blog Module

- Continue development of blog module

## 2025-10-9 [Reniel]

#### Blog Module

- Write blog module
- Insert data backend database
- Can search
- Can sorting
- Edit is still ongoing

#### My Income

- Fixed computation of withholding tax, discount and amount paid (Including summary)

#### User Master

- Fixed creating user master

#### Announcement

- Fixed tagging issue(Expired/Active)
- Fixed Ordering issue in client, applicant and landing page

### Premium Member

- Fixed retrieving summary data of Membership

## 2025-10-10 [Reniel]

#### Single Purchase

- Get the discount per plan (Apply in every transaction)
- Can't proceed once no item in the cart
- Fixed calculation issue (Single and Limited offer purchasing upon purchasing)

## 2025-10-12 [Reniel]

#### Single Purchase

- Get the discount per plan (Apply in every transaction)
- Can't proceed once no item in the cart
- Fixed calculation issue (Packages upon purchasing)
- Preview of package orders

### Messages

- Start development of auto sms in client right after regitration

## 2025-10-13 [Reniel]

#### Blog Module

- Finished development of blog in the admin side
  1. Add, Edit Delete, Search,
  2. Unlisted, featuring article
  3. Preview is waiting for the base format from landing page (Pending)

#### Page Authorization Module

- Add function that will notif the client once admin change their authorization access

#### Hiring Companies Module

- Add function for suspend client account

### Terms And Condition

- Fixed updating function

### User Master

- Fixed updating module access (resetting form once close)

## 2025-10-14 [Reniel]

### Unverified Applicant

- Add default content for email

### Preview Orders

- Fixed displaying of activation and expiration date (Single Purchase)
- Fixed Generation of Invoice (Mismatched data)

### Client

- Supply data in orders once client activate their credits
- Messages, Add spinner both contact list and messages

### Blog Module

- Implement Preview right after saving
- Preview before saving

## 2025-10-15 [Reniel]

### Client (Buying single purchase (Paypal))

- Fixed (can't proceed checkout) Error data passing from system to paypal

### Blog Admin

- Adding label in each content (header, body and footer)
- reset form/modal right after successful message
- Fixed (block pasting of an image in header and footer)
- Resizing of modal

### Client

- Fixed (No data showing in Membership Transaction)
- Fixed (Correct/Align Details under My Membership)

## 2025-10-16 [Reniel]

### Client Orders Transactions

- Fixed (Missing Amount Paid, Payment reference, Payment source)
- Fixed (Viewing specific order transaction)
- Fixed (Download transaction)
- Fixed Paypal Transaction (Except Membership plan)
- Fixed (Minimal debugging(formatting dates and numbers))

## 2025-10-17 [Reniel]

### Bug Fixing

- Fixed (Design)
- Fixed (Redirect to the chatbot landing page)
- Fixed (Notification of Free Trial)
- Fixed (redirection rigth after choose your plan)
- Fixed (Formatting of Date and time)
- Fixed (Correction of tagging campaign to limited time offer)
- Fixed (White screen upon opening save posted jobs)
- Fixed (Change content in notif of change/update module)
- Fixed (Create Manual Membership issues)
- Fixed (need to select status when updating user)
- Fixed (no content in green prompt for downloading files)
- Fixed (error sending email to unverified applicant)
- Fixed (need to refresh to reflect changes of FAQ category in FAQ creation modal)

## 2025-10-18 [Reniel]

### Bug Fixing

- Fixed (disable this module but still acessible)
- Fixed (already retain report reviews: need to refresh before ma update yung status to reviewed)
- Fixed (can't update package plan details)
- Fixed (error upon creation of custom package)

## 2025-10-25 [Reniel]

### Bug Fixing

- Add validation for creation of user (password validation)
- Fixed authorization in admin upon accessing modules that required credentials
- Fixed Duplication of module
- Fixed banner admin side
  -- Suspension of banner
  -- Deletion of banner
- Fixed advance search for hiring and recruitment firm
- Align prompt
- Fixed campaign and voucher displaying of status issue
- Add details and correct formatting of voucher upon sending email
- ordering based on created date and startdate

## 2025-10-27 [Reniel]

### Bug Fixing

- admin welcome message to chatbot
  -- redirecting depends on the question
- Extract/Generate of single purchase history
- Real time displaying of data in the client view (Single Purchase)
  -- Job Ads, Scout Email, Banner and Video ads
- Real time displaying of data in the client view (Single Purchase)
  -- Job Ads, Scout Email, Banner and Video ads
- Implement notification upon creation of Voucher and Promocode

## 2025-10-28 [Reniel]

### Bug Fixing

- Retrieve data of subscription in the dashboard
- Blog (Avoid to unfeatured the featured article unless to choose other article to be featured)
- Applicant (Hiring Companies Pagination)
- Applicant (Missing client and its posted jobs)
- Applicant (Removing uploaded file and back to default profile)

## 2025-10-29 [Reniel]

### Bug Fixing

- Applicant (Elivated Icon position (Application Guide))
- Applicant (Missing default profile(avatar) uponn generating resume)
- Handle messages of superadmin, moderator or sub account
- Credential of module who restrict other sub account
- Update status of hiring and recruitment firm

## 2025-10-30 [Reniel]

### Bug Fixing

- Voucher and promocode (Correction of time in the email, correction of prompt)
- Plan and package (Fixed realtime reflect to the client the updates)
- Campaign (Make the start date and end date as null or empty upon reactivation)
- Alert Dialog upon logout (Correction of how dialog will appear to not affect the header)
- User master ("- correction of table header,Include Fullname and Position")

## 2025-11-3 [Reniel]

### Bug Fixing

- Plan and package (Make the admin auto update
- Client Side(Plan and package) - client will based on schedule (Involve history table))
- CLient Side(Single Purchase) - Remain the old data once the set is schedule to eliminate missing cards. (Involved history table), (Job Ads, Scout Email, Video Ads and Banner)
- Single Purchase (Handle in the front end if there is no changes then throw warning. (Job Ads, Scout Email, Video Ads and Banner))
- Single Purchase (Generation of report, create new method backend)
