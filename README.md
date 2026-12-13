# VATSIM Scandinavia Website 
This project is aimed at revamping and enhancing the website for VATSIM Scandinavia using AstroJS.

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Contributing](#contributing)

## Introduction

VATSIM Scandinavia is a division of the VATSIM network dedicated to providing realistic air traffic control and flight simulation experiences in the Scandinavian region. This project focuses on developing a modern and efficient website using AstroJS.

## Features

- **Modern Design:** Utilizes the latest web technologies to provide a visually appealing and user-friendly interface.
- **Static Site Generation:** Generates static HTML files, resulting in faster load times and improved performance.
- **SEO Friendly:** Optimized for search engines to ensure better discoverability.
- **Responsive:** Designed to work seamlessly across various devices and screen sizes.
- **Customizable:** Easily customizable to fit the specific requirements and preferences of VATSIM Scandinavia.

## Installation

To install and run this project locally, follow these steps:

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/vatsim-scandinavia-website.git
   ```
2. Navigate to the project directory:

   ```bash
   cd home
   ```
3. Install dependencies:

   ```bash
   npm i
   ```

## Usage

Run local dev
   ```bash
   npm run dev
   ```

Run build
   ```bash
   npm run build
   ```
The compiled website will be available in the dist directory.

Run tests
   ```bash
   npm test
   ```

## Editing staff

The staff page and announcement author titles come from `src/data/staff-positions.json`. Each entry is a **Position** (see `GLOSSARY.md`):

```json
{
  "title": "Event Coordinator Denmark",
  "email": "events-denmark@vatsim-scandinavia.org",
  "fir": "DK",
  "teams": ["event"],
  "rank": "member",
  "holder": { "cid": 1234567, "name": "Jane Doe", "country": "DK", "avatar": "/img/staff/jdoe.webp", "availability": "AVL" }
}
```

- `fir` (optional): shows the Position in that FIR's team. One of `DK`, `NO`, `SE`, `FI`, `IS`.
- `teams`: vACC-wide teams it also appears in: `director` (the vACC Director: exactly one Position), `board`, `tech`, `event`. Every Position needs an `fir`, a team, or both.
- `rank`: `director`, `deputy`, `lead` or `member`. Teams are sorted by rank, then title. The Board lists vACC-wide directors first, then FIR directors.
- `holder`: the person holding it, or `null` when vacant. `country` is their own flag; `availability` is `AVL`, `OOO` or `DEP`. Someone holding two Positions appears as two entries with the same `cid`.
- `email` (optional) belongs to the Position, not the person.

Mistakes fail `npm run build` and `npm test` with a message like `→ at positions[5].fir` (entries count from 0).

## Contributing
Contributions are welcome! If you'd like to contribute to this project, please follow these guidelines:

1. Fork the repository.
2. Create a new branch (git checkout -b feature/your-feature).
3. Make your changes.
4. Commit your changes (git commit -am 'Add some feature').
5. Push to the branch (git push origin feature/your-feature).
6. Create a new Pull Request.
