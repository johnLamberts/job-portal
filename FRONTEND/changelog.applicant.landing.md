## 09-26-2025

#### Forgot Password

- Add Change Password via security questions
- Change design to accordion to allow forgot password multiple options

#### Security Questions

- Add dto/models/services/schema

#### Profile Registration (Personal Information)

- Add Security Questions Guideline
- Include in form security questions (#1 and #2)

## 09-29-2025

#### From backend (Refactor Account deletion)

- Delete account now marks the account for deletion then add deletion date for 24 hr period comparison
- If user logs to a deleted account that is marked for deletion,
  the system will check first if the account deletion period is beyond 24 hrs.
  If true, delete the account permanently, else proceed to log in while removing the deletion mark and deletion date
- If user tries to register an account that marked for deletion, the system
  will check if the deletion period is beyond 24 hrs. If true delete the account permanently; else, proceed to the registration

## 09-30-25

- Fix bugs encountered by JK during September 15-17
- Fix bugs encountered by JK during September 22-24

## 10-01-25 

- Add service and dialog for terms and conditions in applicant and landing page
- Add terms and conditions to applicant registration
- Match terms and condition to current page language (JP, CN, EN, KR)

## 10-02-25

#### Applicant Guideline / Advertise with Us Page

- Initial migration of svg component to webp files in applicant guideline -> advertise with us page

#### From backend (Add Applicant Company View Counter)

- Each Applicant will now increment the view count of a company with (limited to 1 company view per applicant)

## 10-03-2025

#### Hiring Companies Banner ads

- Filter expired banners

#### Landing/Applicant Page Video Carousel

- Add thumbnail display of video with placeholder instead of frozen video

## 10-07-2025

#### Apply Job / Profile registration save/complete 

- Add loading notification

#### Account registration (Initial)

- Enable auto scroll to fields with errors
- Add BasicTextEditor for Terms and Conditions Display

## 10-08-2025

#### From backend (Account registration)

- Ensure account creation to start at 1 if no applicants are created yet

#### From backend (Get a Quote dialog)

- Rename 2 duplicate job advertisements in email content

## 10-09-25

#### SEO 

- Add initial meta tags for whole page

## 10-10-25

#### Banner display landing page

- Now display banner schedule for the day 

#### From backend (Applicant client view counter)

- Ensure function to run only if logged in user is an applicant

#### Applicant profile avatar

- Add default image for male and female applicants

#### Applicant work experience update

- Adjust layout of display during update

## 10-13-25

#### (New) Blog Module Display

- Blog Module is live

#### Applicant profile

- Remove security questions from form schema during update

## 10-14-25

#### Blog Module Display

- Show view more in categories if categories is more than 3

#### Applicant profile

- Fix concerns encountered by QA

## 10-15-25

#### Applicant Registration

- Rename education, license certificate header

#### Applicant Profile

- Add duplicate phone number validation
- Rename education, license certificate header
- Add loader to generate resume

#### Applicant Guideline

- Corrected label

#### Blog Module Display

- Headers will only display raw text

#### Applicant Work Preference

- Add validation for negative values

#### Login/Registration

- Hide modal after selection during login/registration

## 10-16-25

#### Hiring Companies Display

- Display only scheduled banner

#### Blog Module Display

- Make article title visible in breadcrumb

#### Work Schedule Dropdown 

- Add 2 options (Night shift, Flexible)

## 10-17-25

#### Applicant Guideline

- Corrected label

#### Blog Module Display

- Display tags in sidebar

#### Marital, and Gender dropdowns

- Add hover effect

#### Applicant Registration (Work Experience)

- Change descriptions/labels

#### Applicant Registration (Work Preference)

- Add validation for negative/invalid values

## 10-23-25

- Fix issues encountered by JK during testing 9/29 - 10/01 2025

## 10-27-25

- Fix the default route `My Page` for Applicant if ***successfully*** login.

## 10-27-25

- Fix the filter for work location, add debouncing input to improve the **api request** thru `search filter`

## 10-28-25

- Adding skeleton loader for the featured articles and list avoiding bad user experience, and removing `Articles not found` display on the screen from the previous version.

- Memoizing the articles fetch from the `api/blog/featured` ***request***

## 10-29-25

- Fix issue when filtering on `work location` when searching for ***specific location***.

- Change display text from ***Hiring Companies*** to **Companies**

- Added preload for bg image on Applicant Guideline

## 10-31-25

#### Jobs

- Ensure valid job details to mitigate undefined errors

#### Blog

- Change display of Related Articles to carousel to consider results greater than 4

## 11-03-25

- Added footer on the **Companies** and **Announcement** page
- Responsive UI for Applicant Page (adding relative unit sizes for fonts, grid, image etc.) 
  - Homepage
  - Advertisement
  - Applicant Guideline
  - Companies
  - Messages 
  - Blogs
  - Jobs
  - News
  - Applicant Dashboard
- Added prefetch query for the **NewestJobs** components, creating robust ***user experience*** while browsing to the newest jobs.
- Added `Blog` menu on the Mobile navbar
- Modify User Interface with ***minimal changes*** for Blog modules to align on `blog_sidebar`
- Fixed navigation for application showing on the end-user having without accessToken on Job List. ***(refer to revision 30187)***


## 11-04-2025

#### From backend (Auto generate resume)

- Match paths of default profile icons to default imgs

## 11-04-25 /JL meow

  - Added lazy loading for large or below-the-fold images to improve rendering performance.
  - Implemented code splitting at the route level to optimize bundle loading.
  - Introduced lazy loading for individual components to reduce initial load time.
  - Configure vite to separate third-party libraries into dedicated vendor chunks // ***currently on inline comments***

## 11-05-25/JL

  - Renamed ***Job Ads*** to ***Job Advertisement*** for improved clarity and professionalism.

  - Reorganized form: 
  
    - **Required Fields**: Company Name, Industry, Country/City, Contact Person Name, Contact Number, Email Address

    - **Optional Fields**: Advertising feature, Advertisement schedule, Budget range, Plan type (standard/customized), and additional requests

## 11-06-25/JL 

  - Fixed template design on the Automated Resume extending the same design on the first page (*should be posted this on backend_changelog_automated_resume*)
  - Added Skeleton Loading on the Job List
  - Fixed bug minimal issue on forms
  - Added inline comments on the vite.config producing error_code 206

## 11-07-25/JL

  - Fixed template design on the resume, quotes notification for email
  - Added loader to button (***core events***)
  - Fixed languages list on *english card* still showing up even it is already exists on the applicant languages. 

## 11-08-25/JL
  - Added localization based on JK list of translated languages.

## 11-10-25/JL
  - Fixed responsiveness on **Advanced Search** in *Job Opening*
  - Fixed default image on Applicant profile
  - Modified video ads muting the video for the initial load.
  - ...

## 11-11-25

  - Updated applicant language for the readability
  - Getting into the list of cities, provinces and municipalities to get translated to en, zh, ko, and ja


