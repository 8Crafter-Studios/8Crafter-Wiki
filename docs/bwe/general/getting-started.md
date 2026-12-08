---
title: Getting Started
page_title: Getting Started
description: What to do after you install the application.
nav_order: 4
mentions:
    - Aevarkan
    - 8Crafter
---

<template-WorkInProgress />

<template-Update
    section="section"
    details="This section is missing information on the Open... and Settings buttons.."
/>
<template-ExpandSection
    details="This section is missing information on how to manually add additional paths for the app to search for worlds."
/>

Upon opening the app, you will be greeted by a list of your Minecraft worlds. If your world doesn't appear, try pressing "Show more" at the bottom of the list.

To begin editing, open the world you'll be making changes to by clicking on its tab in the list.

You can refresh the worlds list by clicking the app logo on the left.

![World directory](/assets/images/general/getting-started/menu-page.png)

<!-- IDEA: Maybe also include screenshots of the mobile/small screen layout. -->

<!-- TODO: Add information on how to manually select a world folder, LevelDB, NBT file, etc. (you use the menu bar: File > Open..., or you use the Open... button) -->

<!-- TODO: Add information about how to add the location of your world files to the list if you are using a custom location. -->

> [!NOTE]
> If your world still doesn't show up after pressing "Show more", then that is a bug. File an issue [here](https://github.com/8Crafter-Studios/Bedrock-World-Editor/issues) with details of your Minecraft configuration.

## World View

Once you have opened a world, you will see a selection of tabs to the left, each pertaining to an aspect of the world you can edit. Here, the `World Settings` tab is selected.

Depending on the tab, you may have a selection of `Node`, `Prismarine-NBT`, `SNBT`, or another format of displaying the data. For most tabs, the `Node` editor format will be available.

![World settings tab](/assets/images/general/getting-started/world-settings.png)

## Database Tab

<template-Update
    section="section"
    details="This section is missing information on the newer Files mode."
/>

Minecraft Bedrock uses [LevelDB](https://minecraft.wiki/w/Bedrock_Edition_level_format) to store world data, a flat key-value database. Due to this flat nature, every single key-value pair can be sorted in one list. This is what the `View Files` tab displays.

![Database view](/assets/images/general/getting-started/view-database.png)

Unlike other editors, such as the Universal Minecraft Tool, Bedrock World Editor is capable of editing almost every single type of data in the LevelDB in a human-readable format, while other editors will either not allow you to edit many types, or only allow you to edit them as binary data.

## Integrations Tab

<template-Update
    section="section"
    details="This section is missing information on the Lily's Money integration and Better on Bedrock integration."
/>

As the Script API for Minecraft Bedrock is rather limiting, add-ons can struggle to implement advanced features. The `Integrations` tab allows add-ons to leverage Bedrock World Editor's capabilities, bypassing constraints of the Script API.

Currently, [WorldEdit Bedrock](https://mcpedl.com/worldedit-be-addon/) by [SIsilicon](https://github.com/SIsilicon) leverages Bedrock World Editor for its biome modification and structure import export features. For more information, see the dedicated integration page [here](../integrations/worldedit-bedrock).

> [!NOTE]
> Integrations are implemented on a case-by-case basis. If you would like to add an integration for your add-on, make a suggestion [here](https://github.com/8Crafter-Studios/Bedrock-World-Editor/issues/new?template=integration-suggestion.md).

![Integrations tab](/assets/images/general/getting-started/integrations.png)

## Scripting

<template-ExpandSection />

Bedrock World Editor allows for scripting in JavaScript via the DevTools console which can be opened with `F12`. The scripting can modify your world data, allowing you to preform batch operations on your world.
