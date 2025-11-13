import { formatDate } from "@/helpers/dateFormatter";
import { ApplicantProfileResponseDto } from "@/models/applicantModels/applicantProfile";

export const handleGeneratePdfResume = (
  applicantData: ApplicantProfileResponseDto,
) => {

  console.log(applicantData);
  
  const htmlContent = `
          <html>
            <head>
              <meta charset="UTF-8">
              <title>Resume</title>
              <style>
                body {
                  font-family: 'Arial', sans-serif;
                  margin: 0;
                  padding: 20px;
                  font-size: 14px;
                  color: #333;
                }
                .container {
                  width: 100%;
                  max-width: 800px;
                  margin: auto;
                  padding: 20px;
                  border: 1px solid #ddd;
                  border-radius: 5px;
                }
                h1 {
                  color: #2c3e50;
                  font-size: 24px;
                  text-align: center;
                }
                p {
                  font-size: 16px;
                  color: #555;
                }
                  
                .section-title {
                  font-weight: bold;
                  font-size: 18px;
                  margin-top: 20px;
                  border-bottom: 2px solid #2c3e50;
                  padding-bottom: 5px;
                }
                ul {
                  margin-top: 10px;
                  padding-left: 20px;
                }
                li {
                  font-size: 16px;
                  color: #333;
                }

                .grid-container {
                   display: grid;
                   grid-template-columns: 30% 70%;
                }
              </style>
            </head>
            <body>
              <div class="grid-container">
                <div class=""></div>

                <div></div>
                <h1>${applicantData.firstName} ${applicantData.lastName}</h1>
                <p>Email: ${applicantData.email}</p>
                
                <div class="section-title">Skills</div>
                <ul>
                  ${applicantData!.applicantSkills
                    .map((skill) => `<li>${skill}</li>`)
                    .join("")}
                </ul>
              </div>
            </body>
          </html>
        `;

  const htmlContent2 = `<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
      integrity="sha512-Evv84Mr4kqVGRNSgIGL/F/aIDqQb7xQ2vcrdIwxfjThSH8CSR7PBEakCr51Ck+w+/U6swU2Im1vVX0SVk9ABhg=="
      crossorigin="anonymous"
      referrerpolicy="no-referrer"
    />

    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      body {
        font-family: "Arial", "sans-serif";
        margin: 0;
        padding: 0;
        font-size: 14px;
        color: #333;        
      }
      li {
        list-style: none;
      }
      a {
        text-decoration: none;
      }

      .resume-layout {
        display: grid;
        grid-template-columns: 35% 65%;
        height: 100vh;
      }

      .side-bar-col {
        display: flex;
        flex-direction: column;        
        gap: 15px;
        padding: 5px;
        background-color: #F9E0BB;        
      }

      .right-panel {
        padding: 10px;
      }

      .text-center {
        text-align: center;
      }
    </style>
  </head>
  <body>
    <div class="resume-layout">
      <div class="side-bar-col">
        <div style="display: flex; justify-content: center">
          <img style="width: 120px; height: 120px; " src="${
            applicantData.avatarFilePath != null
              ? applicantData.avatarFilePath
              : "https://localhost:7037/Assets/icons/thumbnail-icon.png"
          }" alt="" />
        </div>

        <h3
          style="
            text-align: center;
            text-transform: uppercase;
            font-size: large;
          "
        >
          My Details
        </h3>

        <div
          style="
            display: flex;
            flex-direction: column;
            gap: 10px;            
            padding: 0 10px 0 10px;
            margin-bottom: 15px;
          "
        >
          <div
            style="display: grid; grid-template-columns: 1fr 1fr; row-gap: 5px"
          >
            <p>Nationality:</p>
            <p style="font-weight: 600">${applicantData.nationality}</p>
          </div>

          <div
            style="display: grid; grid-template-columns: 1fr 1fr; row-gap: 5px"
          >
            <p>Gender:</p>
            <p style="font-weight: 600">${
              applicantData.gender == 1 ? "Male" : "Female"
            }</p>
          </div>

          <div
            style="display: grid; grid-template-columns: 1fr 1fr; row-gap: 5px"
          >
            <p>Birthdate:</p>
            <p style="font-weight: 600">${formatDate(
              applicantData.birthdate,
            )}</p>
          </div>

          <div
            style="display: grid; grid-template-columns: 1fr 1fr; row-gap: 5px"
          >
            <p>Marital Status:</p>
            <p style="font-weight: 600">${
              applicantData.maritalStatus == 1 ? "Single" : "Married"
            }</p>
          </div>
        </div>

        <div style="width: 100%; border: 1px solid #884A39"></div>

        <h3
          style="text-align: left; text-transform: uppercase; font-size: medium"
        >
          Education
        </h3>

        <div style="display: flex; flex-direction: column; gap: 25px">
            <section style="display: flex; flex-direction: column; gap: 15px">
                ${applicantData.applicantEducations
                  .map(
                    (
                      educ,
                    ) => `<div style="display: flex; flex-direction: column; gap: 5px">
                        <div style="display: flex; align-items: center; gap: 5px">
                        <img src="https://localhost:7037/Assets/icons/bullet-icon.png" style="height: 10px; width: 10px;"></img>
                        <h4>${educ.level}</h4>
                        </div>

                        <div
                        style="
                            padding-left: 15px;
                            display: flex;
                            flex-direction: column;
                            gap: 5px;
                        "
                        >
                        <h4 style="font-weight: 500">${educ.university}</h4>
                        <p>${
                          educ.dateFrom != null
                            ? new Date(educ.dateFrom).getFullYear()
                            : "NA"
                        } - ${
                          educ.dateUntil != null
                            ? new Date(educ.dateUntil).getFullYear()
                            : "NA"
                        }</p>
                    </div>
                </div>`,
                  )
                  .join("")}                    
            </section>

            <div style="width: 100%; border: 1px solid #884A39"></div>

            <section>
                <h3
                    style="
                    text-align: left;
                    text-transform: uppercase;
                    font-size: medium;
                    "
                >
                    Licenses
                </h3>

                <div
                    style="
                    padding-left: 15px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    "
                >
                    ${applicantData.applicantLicenses
                      .map(
                        (license) =>
                          `<h4 style="font-weight: 500">${license.licenseName}</h4>`,
                      )
                      .join("")}           

                </div>

            
            </section>

            <section>
            <h3
                style="
                text-align: left;
                text-transform: uppercase;
                font-size: medium;
                "
            >
                Certificates
            </h3>

            <div
                style="
                padding-left: 15px;
                display: flex;
                flex-direction: column;
                gap: 10px;
                "
            >
            ${applicantData.applicantCertificates
              .map(
                (cert) => `
                    <h4 style="font-weight: 500">${
                      cert.otherCertificateName != null
                        ? cert.otherCertificateName
                        : cert.certificateName
                    }</h4>`,
              )
              .join("")}       

              </div>
            </section>

            <section>
                <h3
                    style="
                    text-align: left;
                    text-transform: uppercase;
                    font-size: medium;
                    "
                >
                    Skills
                </h3>

                <div
                    style="
                    padding-left: 15px;
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                    "
                >

                ${applicantData.applicantSkills
                  .map(
                    (skill) => ` <div
                            style="
                            padding-left: 5px;
                            display: flex;
                            flex-direction: column;
                            gap: 5px;
                            "
                        >
                        <h4 style="font-weight: 500">${skill.subSkillName}</h4>
                        
                </div>`,
                  )
                  .join("")}      
                        
            </section>
        </div>
        
      </div>

      <div class="right-panel">
       <section style="width:100%; display: flex; flex-direction: column; gap:35px; border-bottom: 4px solid #884A39; padding: 20px;">
          <div style="display: flex; flex-direction: column; gap: 10px">
            <h3 style="font-size: 42px; text-transform: uppercase">
              ${applicantData.firstName} ${applicantData.lastName}
            </h3>
            <h3
              style="font-size: 32px; text-transform: uppercase; font-weight: 400"
            >
              ${applicantData.applicantExperiences[0]?.position}
            </h3>
          </div>
  
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; column-gap: 20px; row-gap: 20px;">
             ${applicantData.applicantLanguages
               .map(
                 (lang) =>
                   `<div style="display: flex; flex-direction: column; gap:8px">
                        <p>${lang.languageName}</p>
                        <div style="width: 100%; height: 10px; border-radius: 5px; background-color: bisque; position: relative;">
                            <div style="width: ${
                              (lang.listeningRating / 5) * 100
                            }; height: 10px; border-radius: 5px; background-color: #884A39; top: 0; left: 0;"></div>
                        </div>
                    </div>`,
               )
               .join("")}            
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; column-gap:35px; row-gap: 10px;">
            <div style="display: flex; align-items: center; gap: 5px">
              <img src="https://localhost:7037/Assets/icons/mail-icon.png" style="height: 16px; width: 16px;"></img>
              <p>${applicantData.email}</p>
            </div>

            <div style="display: flex; align-items: center; gap: 5px">
              <img src="https://localhost:7037/Assets/icons/phone-call-icon.png" style="height: 16px; width: 16px;"></img>
              <p>${applicantData.applicantPhoneNumbers[0].phoneNumber}</p>
            </div>

            <div style="display: flex; align-items: center; gap: 5px">
              <img src="https://localhost:7037/Assets/icons/pin-icon.png" style="height: 16px; width: 16px;"></img>
              <p>${applicantData.currentAddress}</p>
            </div>

            <div style="display: flex; align-items: center; gap: 5px">
              <img src="https://localhost:7037/Assets/icons/calendar-icon.png" style="height: 16px; width: 16px;"></img>
              <p style="text-transform: capitalize">${
                applicantData?.applicantWorkPreference?.availabilityToStart
              }</p>
            </div>
          </div>
        </section>


        <section style="width:100%; display: flex; flex-direction: column; gap:15px; padding: 20px;">
          <div style="display: flex; align-items: center; gap: 15px">
            <img src="https://localhost:7037/Assets/icons/user-icon.png" style="height: 16px; width: 16px;"></img>
            <h3>Profile</h3>
          </div>

          <p style=" padding-left:15px; text-align: justify; line-height: 1.6; white-space: pre-line">
            ${
              applicantData.myStrongPoint
                ? applicantData.myStrongPoint
                : "-- not provided --"
            } 
          </p>
        </section>

        <section style="width:100%; display: flex; flex-direction: column; gap:20px; padding: 20px;">
          <div style="display: flex; align-items: center; gap: 15px">
            <img src="https://localhost:7037/Assets/icons/briefcase-icon.png" style="height: 16px; width: 16px;"></img>
            <h3>Work Experience</h3>
          </div>
          
          <div style="width:100%; break-inside: avoid; display:flex; flex-direction: column; gap:20px; ">
                ${applicantData.applicantExperiences
                  .map(
                    (exp) =>
                      `<div style="display: flex; align-items: center;">
                        <div style="width: 80px; display: flex; flex-direction: column; gap: 5px; align-items: center; justify-content: center; padding-right: 10px;">
                            <p style="font-weight: 600;">${new Date(
                              exp.start,
                            ).getFullYear()}</p>
                            <p>-</p>
                            <p style="font-weight: 600">${
                              exp.end != undefined && !exp.isStillInRole
                                ? new Date(exp.end).getFullYear()
                                : "Present"
                            }</p>
                        </div>

                        <div style="display: flex; flex-direction: column; gap: 5px; align-items: start; justify-content: center;  border-left: 2px solid #884A39; padding-left: 10px;">
                            <h4>${exp.position}</h4>
                            <p>${exp.companyName}</p>
                            <p>${exp.industry}</p>

                            <div style="display: flex; flex-direction: column; gap:5px; padding-left: 5px;">
                                <div style="display: flex; align-items: start; gap: 5px;">
                                    <img src="https://localhost:7037/Assets/icons/bullet-icon.png" style="height: 10px; width: 10px; margin-top: 3px;"></img>    
                                    
                                    <p style="white-space: pre-line">${
                                      exp.description
                                    }</p>
                                </div>                                
                            </div>
                        </div>                        
                    </div>`,
                  )
                  .join("")}                           
          </div>        
        </section>
      </div>

      <img src="https://localhost:7037/Assets/img/LOGO_Rubix.png" style="height: 80px; width: auto; position: absolute; bottom: 0; right: 0;"/>
    </div>
  </body>
</html>`;

  return htmlContent;
};
