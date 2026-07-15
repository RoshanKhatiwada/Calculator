"use strict";

/* =========================================================
   DUO TAX CONSTRUCTION COST CALCULATOR
   Demonstration calculation logic for the redesign prototype
   ========================================================= */

/* =========================
   1. DOM ELEMENTS
   ========================= */

const calculatorForm = document.getElementById(
    "constructionCalculator"
);

const propertyTypeInput = document.getElementById(
    "propertyType"
);

const completionYearInput = document.getElementById(
    "completionYear"
);

const stateInput = document.getElementById(
    "state"
);

const buildTypeInput = document.getElementById(
    "buildType"
);

const floorAreaInput = document.getElementById(
    "floorArea"
);

const bedroomsInput = document.getElementById(
    "bedrooms"
);

const bathroomsInput = document.getElementById(
    "bathrooms"
);

const floorsInput = document.getElementById(
    "floors"
);

const garageSpacesInput = document.getElementById(
    "garageSpaces"
);

const externalWallsInput = document.getElementById(
    "externalWalls"
);

const roofTypeInput = document.getElementById(
    "roofType"
);

const airConditioningInput = document.getElementById(
    "airConditioning"
);

const solarPanelsInput = document.getElementById(
    "solarPanels"
);

const resetCalculatorButton = document.getElementById(
    "resetCalculator"
);

const downloadEstimateButton = document.getElementById(
    "downloadEstimate"
);

const formError = document.getElementById(
    "formError"
);

const estimatedCostElement = document.getElementById(
    "estimatedCost"
);

const estimatedRangeElement = document.getElementById(
    "estimatedRange"
);

const costPerSquareMetreElement = document.getElementById(
    "costPerSquareMetre"
);

const summaryFloorAreaElement = document.getElementById(
    "summaryFloorArea"
);

const baseConstructionCostElement = document.getElementById(
    "baseConstructionCost"
);

const featureCostElement = document.getElementById(
    "featureCost"
);

const siteAllowanceElement = document.getElementById(
    "siteAllowance"
);

const contingencyCostElement = document.getElementById(
    "contingencyCost"
);

const totalEstimatedCostElement = document.getElementById(
    "totalEstimatedCost"
);

const estimateStatusElement = document.querySelector(
    ".estimate-status"
);

const resultsPanel = document.querySelector(
    ".results-panel"
);

/* =========================
   2. CALCULATION DATA
   ========================= */

/*
    These values are demonstration assumptions only.

    In a production environment, they should be replaced
    with Duo Tax's validated construction rates and
    internal estimation methodology.
*/

const baseRatesPerSquareMetre = {
    "granny-flat": 2300,
    house: 2500,
    duplex: 2700,
    townhouse: 2650,
    apartment: 2900,
    commercial: 3150
};

const stateMultipliers = {
    nsw: 1.08,
    vic: 1.04,
    qld: 1.00,
    wa: 1.03,
    sa: 0.98,
    tas: 1.01,
    act: 1.10,
    nt: 1.13
};

const buildTypeMultipliers = {
    "new-build": 1.00,
    extension: 1.18,
    renovation: 1.25
};

const finishLevelMultipliers = {
    economy: 0.88,
    standard: 1.00,
    premium: 1.22,
    luxury: 1.48
};

const externalWallCosts = {
    "brick-veneer": 0,
    "double-brick": 21000,
    timber: 9000,
    rendered: 14000,
    concrete: 28000
};

const roofTypeCosts = {
    colorbond: 0,
    "concrete-tile": 8500,
    terracotta: 16000,
    "flat-roof": 22000
};

const airConditioningCosts = {
    none: 0,
    split: 6500,
    ducted: 18000
};

const solarPanelCosts = {
    no: 0,
    yes: 10500
};

const propertySiteAllowances = {
    "granny-flat": 15000,
    house: 26000,
    duplex: 34000,
    townhouse: 30000,
    apartment: 42000,
    commercial: 52000
};

/* =========================
   3. CURRENT RESULT
   ========================= */

let latestEstimate = null;

/* =========================
   4. HELPER FUNCTIONS
   ========================= */

function formatCurrency(value) {
    return new Intl.NumberFormat(
        "en-AU",
        {
            style: "currency",
            currency: "AUD",
            maximumFractionDigits: 0
        }
    ).format(value);
}

function formatNumber(value) {
    return new Intl.NumberFormat(
        "en-AU",
        {
            maximumFractionDigits: 0
        }
    ).format(value);
}

function roundToNearestHundred(value) {
    return Math.round(value / 100) * 100;
}

function getSelectedFinishLevel() {
    const selectedFinishInput = document.querySelector(
        'input[name="finishLevel"]:checked'
    );

    return selectedFinishInput
        ? selectedFinishInput.value
        : "";
}

function getSelectedOptionText(selectElement) {
    if (
        !selectElement ||
        selectElement.selectedIndex < 0
    ) {
        return "";
    }

    return selectElement.options[
        selectElement.selectedIndex
    ].textContent.trim();
}

function getFinishLevelLabel() {
    const selectedFinishInput = document.querySelector(
        'input[name="finishLevel"]:checked'
    );

    if (!selectedFinishInput) {
        return "";
    }

    const selectedCard = selectedFinishInput.closest(
        ".choice-card"
    );

    const selectedTitle = selectedCard
        ? selectedCard.querySelector("strong")
        : null;

    return selectedTitle
        ? selectedTitle.textContent.trim()
        : selectedFinishInput.value;
}

function showError(message, field = null) {
    formError.textContent = message;
    formError.classList.add("is-visible");

    if (field) {
        field.focus();
    }
}

function clearError() {
    formError.textContent = "";
    formError.classList.remove("is-visible");
}

function animateEstimate() {
    estimatedCostElement.classList.remove(
        "is-updating"
    );

    void estimatedCostElement.offsetWidth;

    estimatedCostElement.classList.add(
        "is-updating"
    );
}

/* =========================
   5. CLEAR RESULTS
   ========================= */

function clearResults() {
    estimatedCostElement.textContent = "—";
    estimatedRangeElement.textContent = "—";
    costPerSquareMetreElement.textContent = "—";
    summaryFloorAreaElement.textContent = "—";

    baseConstructionCostElement.textContent = "—";
    featureCostElement.textContent = "—";
    siteAllowanceElement.textContent = "—";
    contingencyCostElement.textContent = "—";
    totalEstimatedCostElement.textContent = "—";

    estimateStatusElement.textContent = "Complete Form";

    downloadEstimateButton.disabled = true;

    latestEstimate = null;
}

/* =========================
   6. FORM VALIDATION
   ========================= */

function validateForm() {
    clearError();

    if (!propertyTypeInput.value) {
        showError(
            "Please select an investment property type.",
            propertyTypeInput
        );

        return false;
    }

    if (!completionYearInput.value) {
        showError(
            "Please select the expected completion year.",
            completionYearInput
        );

        return false;
    }

    if (!stateInput.value) {
        showError(
            "Please select a state or territory.",
            stateInput
        );

        return false;
    }

    if (!buildTypeInput.value) {
        showError(
            "Please select a build type.",
            buildTypeInput
        );

        return false;
    }

    const floorArea = Number(
        floorAreaInput.value
    );

    if (
        !Number.isFinite(floorArea) ||
        floorArea < 40 ||
        floorArea > 700
    ) {
        showError(
            "Please enter a floor area between 40 m² and 700 m².",
            floorAreaInput
        );

        return false;
    }

    const bedrooms = Number(
        bedroomsInput.value
    );

    if (
        !Number.isFinite(bedrooms) ||
        bedrooms < 1 ||
        bedrooms > 12
    ) {
        showError(
            "Please enter between 1 and 12 bedrooms.",
            bedroomsInput
        );

        return false;
    }

    const bathrooms = Number(
        bathroomsInput.value
    );

    if (
        !Number.isFinite(bathrooms) ||
        bathrooms < 1 ||
        bathrooms > 10
    ) {
        showError(
            "Please enter between 1 and 10 bathrooms.",
            bathroomsInput
        );

        return false;
    }

    if (!floorsInput.value) {
        showError(
            "Please select the number of floors.",
            floorsInput
        );

        return false;
    }

    if (!garageSpacesInput.value) {
        showError(
            "Please select the number of garage spaces.",
            garageSpacesInput
        );

        return false;
    }

    if (!getSelectedFinishLevel()) {
        showError(
            "Please select a finish level."
        );

        return false;
    }

    if (!externalWallsInput.value) {
        showError(
            "Please select an external wall type.",
            externalWallsInput
        );

        return false;
    }

    if (!roofTypeInput.value) {
        showError(
            "Please select a roof type.",
            roofTypeInput
        );

        return false;
    }

    if (!airConditioningInput.value) {
        showError(
            "Please select an air conditioning option.",
            airConditioningInput
        );

        return false;
    }

    if (!solarPanelsInput.value) {
        showError(
            "Please select a solar panel option.",
            solarPanelsInput
        );

        return false;
    }

    return true;
}

/* =========================
   7. CALCULATE ESTIMATE
   ========================= */

function calculateEstimate() {
    const propertyType = propertyTypeInput.value;

    const completionYear = Number(
        completionYearInput.value
    );

    const selectedState = stateInput.value;
    const buildType = buildTypeInput.value;
    const finishLevel = getSelectedFinishLevel();

    const floorArea = Number(
        floorAreaInput.value
    );

    const bedrooms = Number(
        bedroomsInput.value
    );

    const bathrooms = Number(
        bathroomsInput.value
    );

    const numberOfFloors = Number(
        floorsInput.value
    );

    const garageSpaces = Number(
        garageSpacesInput.value
    );

    const externalWallType =
        externalWallsInput.value;

    const roofType =
        roofTypeInput.value;

    const airConditioning =
        airConditioningInput.value;

    const solarPanels =
        solarPanelsInput.value;

    const baseRate =
        baseRatesPerSquareMetre[propertyType];

    const stateMultiplier =
        stateMultipliers[selectedState];

    const buildTypeMultiplier =
        buildTypeMultipliers[buildType];

    const finishLevelMultiplier =
        finishLevelMultipliers[finishLevel];

    /*
        Future cost escalation:
        3.5% is added for each year after 2026.
    */

    const baseYear = 2026;

    const yearsAfterBase =
        Math.max(
            completionYear - baseYear,
            0
        );

    const yearEscalationMultiplier =
        Math.pow(
            1.035,
            yearsAfterBase
        );

    /*
        Smaller buildings may have a higher cost per m²,
        while very large projects may receive a modest
        economy-of-scale adjustment.
    */

    let sizeAdjustment = 1;

    if (floorArea < 100) {
        sizeAdjustment = 1.08;
    }

    if (floorArea > 450) {
        sizeAdjustment = 0.95;
    }

    const baseConstructionCost =
        floorArea *
        baseRate *
        stateMultiplier *
        buildTypeMultiplier *
        finishLevelMultiplier *
        yearEscalationMultiplier *
        sizeAdjustment;

    /*
        Additional room and building-feature allowances.
    */

    const additionalBedroomCost =
        Math.max(
            bedrooms - 2,
            0
        ) * 9500;

    const additionalBathroomCost =
        Math.max(
            bathrooms - 1,
            0
        ) * 17500;

    const additionalFloorCost =
        Math.max(
            numberOfFloors - 1,
            0
        ) * 32000;

    const garageCost =
        garageSpaces * 15000;

    const wallCost =
        externalWallCosts[
            externalWallType
        ];

    const roofCost =
        roofTypeCosts[
            roofType
        ];

    const airConditioningCost =
        airConditioningCosts[
            airConditioning
        ];

    const solarCost =
        solarPanelCosts[
            solarPanels
        ];

    const buildingFeatureCost =
        additionalBedroomCost +
        additionalBathroomCost +
        additionalFloorCost +
        garageCost +
        wallCost +
        roofCost +
        airConditioningCost +
        solarCost;

    /*
        Site allowance depends on property type and state.
    */

    let siteAllowance =
        propertySiteAllowances[
            propertyType
        ] * stateMultiplier;

    if (buildType === "extension") {
        siteAllowance *= 1.08;
    }

    if (buildType === "renovation") {
        siteAllowance *= 1.12;
    }

    const subtotal =
        baseConstructionCost +
        buildingFeatureCost +
        siteAllowance;

    /*
        Contingency allowance:
        New build: 7%
        Extension: 8.5%
        Renovation: 10%
    */

    let contingencyRate = 0.07;

    if (buildType === "extension") {
        contingencyRate = 0.085;
    }

    if (buildType === "renovation") {
        contingencyRate = 0.10;
    }

    const contingencyCost =
        subtotal * contingencyRate;

    const totalEstimatedCost =
        subtotal + contingencyCost;

    const roundedBaseConstructionCost =
        roundToNearestHundred(
            baseConstructionCost
        );

    const roundedBuildingFeatureCost =
        roundToNearestHundred(
            buildingFeatureCost
        );

    const roundedSiteAllowance =
        roundToNearestHundred(
            siteAllowance
        );

    const roundedContingencyCost =
        roundToNearestHundred(
            contingencyCost
        );

    const roundedTotalEstimatedCost =
        roundToNearestHundred(
            totalEstimatedCost
        );

    const lowerEstimate =
        roundToNearestHundred(
            roundedTotalEstimatedCost * 0.95
        );

    const upperEstimate =
        roundToNearestHundred(
            roundedTotalEstimatedCost * 1.10
        );

    const costPerSquareMetre =
        roundToNearestHundred(
            roundedTotalEstimatedCost /
            floorArea
        );

    return {
        propertyType,
        completionYear,
        selectedState,
        buildType,
        finishLevel,
        floorArea,
        bedrooms,
        bathrooms,
        numberOfFloors,
        garageSpaces,
        externalWallType,
        roofType,
        airConditioning,
        solarPanels,
        baseConstructionCost:
            roundedBaseConstructionCost,
        buildingFeatureCost:
            roundedBuildingFeatureCost,
        siteAllowance:
            roundedSiteAllowance,
        contingencyCost:
            roundedContingencyCost,
        totalEstimatedCost:
            roundedTotalEstimatedCost,
        lowerEstimate,
        upperEstimate,
        costPerSquareMetre
    };
}

/* =========================
   8. DISPLAY ESTIMATE
   ========================= */

function displayEstimate(estimate) {
    animateEstimate();

    estimatedCostElement.textContent =
        formatCurrency(
            estimate.totalEstimatedCost
        );

    estimatedRangeElement.textContent =
        `${formatCurrency(
            estimate.lowerEstimate
        )} – ${formatCurrency(
            estimate.upperEstimate
        )}`;

    costPerSquareMetreElement.textContent =
        formatCurrency(
            estimate.costPerSquareMetre
        );

    summaryFloorAreaElement.textContent =
        `${formatNumber(
            estimate.floorArea
        )} m²`;

    baseConstructionCostElement.textContent =
        formatCurrency(
            estimate.baseConstructionCost
        );

    featureCostElement.textContent =
        formatCurrency(
            estimate.buildingFeatureCost
        );

    siteAllowanceElement.textContent =
        formatCurrency(
            estimate.siteAllowance
        );

    contingencyCostElement.textContent =
        formatCurrency(
            estimate.contingencyCost
        );

    totalEstimatedCostElement.textContent =
        formatCurrency(
            estimate.totalEstimatedCost
        );

    estimateStatusElement.textContent =
        "Estimate Ready";

    downloadEstimateButton.disabled = false;
}

/* =========================
   9. DOWNLOAD ESTIMATE
   ========================= */

function downloadEstimate() {
    if (!latestEstimate) {
        return;
    }

    const currentDate =
        new Intl.DateTimeFormat(
            "en-AU",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        ).format(
            new Date()
        );

    const reportContent = `
DUO TAX
CONSTRUCTION COST ESTIMATE

Estimate generated: ${currentDate}

PROJECT DETAILS
----------------------------------------
Property type: ${getSelectedOptionText(propertyTypeInput)}
Completion year: ${getSelectedOptionText(completionYearInput)}
State or territory: ${getSelectedOptionText(stateInput)}
Build type: ${getSelectedOptionText(buildTypeInput)}

BUILDING SPECIFICATIONS
----------------------------------------
Floor area: ${formatNumber(latestEstimate.floorArea)} m²
Bedrooms: ${latestEstimate.bedrooms}
Bathrooms: ${latestEstimate.bathrooms}
Number of floors: ${latestEstimate.numberOfFloors}
Garage spaces: ${latestEstimate.garageSpaces}

MATERIALS AND FINISH
----------------------------------------
Finish level: ${getFinishLevelLabel()}
External wall type: ${getSelectedOptionText(externalWallsInput)}
Roof type: ${getSelectedOptionText(roofTypeInput)}
Air conditioning: ${getSelectedOptionText(airConditioningInput)}
Solar panels: ${getSelectedOptionText(solarPanelsInput)}

COST BREAKDOWN
----------------------------------------
Base construction: ${formatCurrency(latestEstimate.baseConstructionCost)}
Building features: ${formatCurrency(latestEstimate.buildingFeatureCost)}
Site allowance: ${formatCurrency(latestEstimate.siteAllowance)}
Contingency: ${formatCurrency(latestEstimate.contingencyCost)}

TOTAL ESTIMATED COST
----------------------------------------
${formatCurrency(latestEstimate.totalEstimatedCost)}

Estimated range:
${formatCurrency(latestEstimate.lowerEstimate)} – ${formatCurrency(latestEstimate.upperEstimate)}

Estimated cost per square metre:
${formatCurrency(latestEstimate.costPerSquareMetre)}

IMPORTANT DISCLAIMER
----------------------------------------
This calculator provides an indicative demonstration
estimate only. Actual construction costs may vary
depending on project design, site conditions, labour,
materials, approvals and market conditions.

The demonstration rates in this prototype are not
Duo Tax's verified internal construction rates.
    `.trim();

    const reportBlob = new Blob(
        [reportContent],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const reportUrl =
        URL.createObjectURL(
            reportBlob
        );

    const downloadLink =
        document.createElement(
            "a"
        );

    downloadLink.href = reportUrl;

    downloadLink.download =
        "duo-tax-construction-estimate.txt";

    document.body.appendChild(
        downloadLink
    );

    downloadLink.click();

    downloadLink.remove();

    URL.revokeObjectURL(
        reportUrl
    );
}

/* =========================
   10. FORM SUBMISSION
   ========================= */

calculatorForm.addEventListener(
    "submit",
    function (event) {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        latestEstimate =
            calculateEstimate();

        displayEstimate(
            latestEstimate
        );

        resultsPanel.scrollIntoView(
            {
                behavior: "smooth",
                block: "start"
            }
        );
    }
);

/* =========================
   11. RESET CALCULATOR
   ========================= */

resetCalculatorButton.addEventListener(
    "click",
    function () {
        calculatorForm.reset();

        clearError();
        clearResults();

        calculatorForm.scrollIntoView(
            {
                behavior: "smooth",
                block: "start"
            }
        );
    }
);

/* =========================
   12. DOWNLOAD BUTTON
   ========================= */

downloadEstimateButton.addEventListener(
    "click",
    downloadEstimate
);

/* =========================
   13. CLEAR ERRORS ON EDIT
   ========================= */

const calculatorInputs =
    calculatorForm.querySelectorAll(
        "input, select"
    );

calculatorInputs.forEach(
    function (input) {
        input.addEventListener(
            "input",
            clearError
        );

        input.addEventListener(
            "change",
            clearError
        );
    }
);

/* =========================
   14. INITIALISE
   ========================= */

clearResults();