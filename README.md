# Asharaye Vault 🔐

Asharaye Vault is a simple, lightweight, and secure offline file vault for Android. It allows you to protect your sensitive files behind a master password and biometric (fingerprint) authentication, ensuring your data stays private and accessible only to you. All files are stored exclusively on your device in the app's sandboxed storage, offering a completely offline and secure environment.

## ✨ Features

*   **100% Offline:** Works entirely without an internet connection. Your files never leave your device.
*   **Secure Credential Storage:** Uses `react-native-keychain` to leverage hardware-backed secure storage (e.g., Android Keystore) for your master password.
*   **Biometric Unlock:** Fast and secure access to your vault using your device's fingerprint sensor.
*   **Private File Storage:** Moves files from your phone's shared storage into the app's own private, sandboxed directory, making them inaccessible to other applications.
*   **File Management:**
    *   Add any file from your device to the vault.
    *   View all your protected files in a clean list.
    *   Open and view files with your phone's default applications.
    *   Securely delete files from the vault.
*   **Smart Login:** The app intelligently defaults to biometric login if you've enabled it, but always provides a fallback to the master password.

## 🚀 Technology Stack

This project was built with a focus on simplicity, security, and a native user experience.

*   **Core Framework:** [React Native](https://reactnative.dev/)
*   **Secure Credential Storage:** [react-native-keychain](https://github.com/oblador/react-native-keychain)
*   **Biometric Authentication:** [react-native-biometrics](https://github.com/naoufal/react-native-biometrics)
*   **File System Management:** [react-native-fs](https://github.com/itinance/react-native-fs)
*   **File Selection:** [react-native-document-picker](https://github.com/rnmods/react-native-document-picker)
*   **File Viewing:** [react-native-file-viewer](https://github.com/vinzscam/react-native-file-viewer)
*   **Navigation:** [React Navigation](https://reactnavigation.org/)
*   **Local Data Persistence:** [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)

## 🛠️ Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

You will need `Node.js`, `npm` (or `yarn`), and the React Native development environment set up for Android. Please follow the official React Native documentation for detailed setup instructions: [Setting up the development environment](https://reactnative.dev/docs/environment-setup).

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/Asharaye-Vault.git
    ```2.  **Navigate to the project directory:**
    ```sh
    cd Asharaye-Vault
    ```
3.  **Install NPM packages:**
    ```sh
    npm install
    ```
4.  **Run the application:**
    ```sh
    npx react-native run-android
    ```

## 🧠 Project Evolution: A Note on Architecture

This project started as a full-stack application with a Python (FastAPI) backend. However, due to significant environmental and build-related challenges, a strategic pivot was made to a **100% offline-first architecture**. This decision streamlined the development process and reinforced the core goal of creating a truly private, on-device file vault. This journey highlights the importance of adapting project architecture to meet core objectives effectively.

## 📜 License

This project is licensed under the MIT License - see the `LICENSE.md` file for details.

***

### How to Use This:

1.  Create a new file named `README.md` in the root folder of your `Asharaye_Vault` project.
2.  Copy the text above and paste it into the new file.
3.  **Important:** Replace `https://github.com/your-username/Asharaye-Vault.git` with the actual URL of your repository after you create it on GitHub.
4.  Commit and push this file to your GitHub repository. It will automatically be displayed on your project's main page.
