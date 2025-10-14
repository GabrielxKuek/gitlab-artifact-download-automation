// =============
// logic
// =============
/**
 * 1. enter root group id and retryAttempts into system
 * 2. system queries for subgroups within the group
 * 3. system retrieves all projects within the group
 * 4. iterate over each project
 *  // on each project
 *  4.1. trigger pipeline
 *  4.2. after 5min, pingstatus
 *      4.2.1. if success
 *          4.2.1.1. move to next project
 *      4.2.2. if fail
 *          4.2.2.1. check counter
 *          4.2.2.2. if counter is >retryAttempts, skip to next project
 *          4.2.2.3. increase counter by 1
 *      4.2.3. if other
 *          4.2.3.1. check counter
 *          4.2.3.2. if counter is >retryAttempts, skip to next project       
 *  4.3.end program, list out failed projects, and successful projects
 */

// =============
// imports
// =============
import { fail } from "assert";
import fs from "fs";
import readlineSync from "readline-sync"
import { pipeline } from "stream";

// =============
// config
// =============
const ACCESS_TOKEN = "glpat-SkiweeIF0TphHLzX8fJ6xm86MQp1OmYwNzJkCw.01.1210ygug3";
const PROJECT_ROOT_ID = "116579421";

// =============
// logic
// =============

// reusable request handler
const handleRequest = async (
    fetch_url,
    fetch_method = "GET"
) => {
    const response = await fetch(fetch_url, {
        method: fetch_method,
        headers: {
            "PRIVATE-TOKEN": ACCESS_TOKEN
        }
    });

    if (!response.ok) {
        const errorMessage = await response.text();
        console.error(`Failed: ${response.status} - ${response.statusText}`);
        console.error(errorMessage);
        return;
    }

    return response
}

// get list of projects in all subgroups
/**
 * important keys: [{id}, ...]
 * @returns array of objects
 */
async function getProjectsList() {
    const url = `https://gitlab.com/api/v4/groups/${PROJECT_ROOT_ID}/projects?include_subgroups=true`;
    
    const response = await handleRequest(url)

    let projects = await response.json() 

    // need test this part for returned response format
    // assuming directly inside
    let projectsList = new Array()

    console.log("\n====Projects found: ====\n")

    projects.forEach((project, index) => {
        projectsList.push({
            id: project.id,
            name: project.name
        })
        process.stdout.write(project.name + ", ")
    })
    console.log("\n==========================")

    return projectsList
}

// download artifact based on project id
// hi gabriel youre testing on projector
/**
 * please mark output_file with the folder path so it follows the same format as in gitlab
 * eg ("ippt/${name-of-file.html}")
 * @param {*} project_id 
 * @param {*} working_branch 
 * @param {*} artifact_path 
 * @param {*} job_name 
 * @param {*} output_file 
 * @returns 
 */
async function getArtifactByProjectId(
    project_id,
    artifact_path,
    output_file,
    working_branch = "main",
    job_name = "dependency-check"
) {
    const url = `https://gitlab.com/api/v4/projects/${project_id}/jobs/artifacts/${working_branch}/raw/${artifact_path}?job=${job_name}`;

    const response = await handleRequest(url)

    if (!response) {
        console.error(`Failed to download artifact for project ${project_id}`);
        return false; // Or throw an error
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(output_file, buffer);
    console.log(`Saved to ${output_file}`);
}
/**
 * default - root_id, main
 * @param {*} project_id
 * @param {*} working_branch
 */
async function triggerPipeline(
    project_id,
    working_branch = "main"
) {
    const url = `https://gitlab.com/api/v4/projects/${project_id}/pipeline?ref=${working_branch}`
    
    const response = await handleRequest(url, "POST")
    let job = await response.json()
    let jobId = job.id

    console.log("\n==== Job Created: ====\n")
    console.log(jobId)
    console.log("\n==========================")

    return jobId
} 

async function pingPipelineStatus(
    project_id,
    pipeline_id
) {
    const url = `https://gitlab.com/api/v4/projects/${project_id}/pipelines/${pipeline_id}`

    const response = await handleRequest(url)
    const pipelineStatus = await response.json()

    return pipelineStatus.status
    // switch (response.status) {
    //     case "success":
    //         // proceed to trigger next pipeline
    //         break;
    //     case "failed":
    //         // proceed to trigger pipeline again
    //         break;
    //     case "pending":
    //         // pingPipelineStatus in a few minutes
    //     default:
    //         // pingPipelineStatus in a few minutes
    // }
}

// starts project
async function main() {
    // config
    let failedProjects = new Array()
    let successfulProjects = new Array()
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    // business logic
    console.log("starting process ₍ᐢ. ̫.ᐢ₎ \tresources will be downloaded in output.zip relative to the location this script is running\n")

    // 1. enter root group id and retryAttempts into system
    let rootGroupId = readlineSync.question("Input root group id (this is the parent group all the projects exist in): ")
    if (!rootGroupId) {
        rootGroupId = PROJECT_ROOT_ID
    }
    let retryAttempts = readlineSync.question("Input number of retrys before triggering next pipeline: ")
    
    // 2&3. system queries for subgroups within the group
    let listOfProjects = await getProjectsList()

    // 4. iterate over each project
    for (const project of listOfProjects) {
        // 4.1. trigger pipeline
        let pipelineId = 0;
        let retryFlag = true;
        let triggerFlag = true;
        let counter = 0;

        while (retryFlag) {
            if (triggerFlag) {
                pipelineId = await triggerPipeline(project.id, undefined)
                // let butt = 2097746349
                // let butt2 = 2097746873

                // if (pipelineId == 0) {
                //     pipelineId = butt

                // } else {
                //     pipelineId = butt2
                // }
            }

            await sleep(10000);

            let pipelineStatus = await pingPipelineStatus(project.id, pipelineId)

            switch (pipelineStatus) {
                case "success":
                    let artifact_path = `reports/${project.name}-dependency-check-report.html`
                    console.log("\n"+artifact_path+"\n")
                    // 4.2.1. if success, proceed to trigger next pipeline
                    await getArtifactByProjectId(project.id, artifact_path, artifact_path);
                    retryFlag = false;
                    triggerFlag = false;
                    successfulProjects.push(project.id)
                    break;

                case "failed":
                    // 4.2.2. if fail, proceed to trigger pipeline again
                    counter++;

                    if (counter >= retryAttempts) {
                        console.log(`run failed for ${project.id} after ${retryAttempts} attempts`);
                        retryFlag = false;
                        triggerFlag = false;
                        failedProjects.push(project.id)

                    } else {
                        retryFlag = true;
                        triggerFlag = true;
                    }
                    break;

                default: // inclusive of "pending status"
                    // pingPipelineStatus in 3 minutes
                    if (pipelineStatus != "pending") {
                        counter++;
                    }

                    if (counter >= retryAttempts) {
                        console.log(`run failed for ${project.id} after ${retryAttempts} attempts`);
                        retryFlag = false;
                        triggerFlag = false;
                        failedProjects.push(project.id)

                    } else {
                        retryFlag = true;
                        triggerFlag = false;
                    }
            }
        }
    }
    console.log("program is over ദ്ദി ˉ͈̀꒳ˉ͈́ )✧")
    console.log("successful projects are as follows")
    console.log(successfulProjects)
    console.log("\nfailed projects are as follows")
    console.log(failedProjects)
}
/* on each project
 *  4.1. trigger pipeline
 *  4.2. after 5min, pingstatus
 *      4.2.1. if success
 *          4.2.1.1. move to next project
 *      4.2.2. if fail
 *          4.2.2.1. check counter
 *          4.2.2.2. if counter is >retryAttempts, skip to next project
 *          4.2.2.3. increase counter by 1
 *      4.2.3. if other
 *          4.2.3.1. check counter
 *          4.2.3.2. if counter is >retryAttempts, skip to next project       
 *  4.3.end program, list out failed projects, and successful projects
*/
main()

