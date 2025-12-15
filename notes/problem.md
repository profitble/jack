# Swift Compilation Error: `cannot find 'Constant' in scope` in expo-glass-effect Module

## Problem

When building an iOS React Native app using Expo SDK 52 with `expo-glass-effect@0.1.8`, the build fails with the following Swift compilation error:

```
❌  (node_modules/expo-glass-effect/ios/GlassEffectModule.swift:9:5)

   7 |     Name("ExpoGlassEffect")
   8 | 
>  9 |     Constant("isLiquidGlassAvailable") {
   10 |     ^ cannot find 'Constant' in scope
```

## Root Cause Analysis

The error occurs because `expo-glass-effect` is using an **outdated API** from `ExpoModulesCore`. The module attempts to use a `Constant` function (singular) that **does not exist** in the current version of ExpoModulesCore.

### Technical Details

1. **API Mismatch**: The `expo-glass-effect` module's `GlassEffectModule.swift` file uses:
   ```swift
   Constant("isLiquidGlassAvailable") {
     // closure returning a value
   }
   ```

2. **Current ExpoModulesCore API**: The current version of `ExpoModulesCore` (bundled with Expo SDK 52) only provides:
   ```swift
   Constants {
     ["key": value]  // Dictionary-based API
   }
   ```
   
   This is defined in `expo-modules-core/ios/Api/Factories/ObjectFactories.swift`:
   ```swift
   public func Constants(@_implicitSelfCapture _ body: @escaping () -> [String: Any?]) -> AnyDefinition {
     return ConstantsDefinition(body: body)
   }
   ```

3. **Version Incompatibility**: The `expo-glass-effect@0.1.8` package was likely built against an older version of ExpoModulesCore that supported the `Constant` (singular) API, but this API has been removed or refactored in newer versions.

## Why This Happens

- **Expo SDK Evolution**: Expo SDK 52 uses a newer version of `expo-modules-core` that has refactored the constants API from individual `Constant()` calls to a dictionary-based `Constants()` approach
- **Module Version Lag**: The `expo-glass-effect` module hasn't been updated to use the new API
- **Breaking Change**: This represents a breaking change in the ExpoModulesCore API that wasn't accounted for in the module

## Solutions

### Solution 1: Update expo-glass-effect (Recommended)

Check if a newer version of `expo-glass-effect` exists that's compatible with Expo SDK 52:

```bash
npm install expo-glass-effect@latest
# or
yarn add expo-glass-effect@latest
```

### Solution 2: Patch the Module (Temporary Fix)

If no updated version exists, you can patch the module to use the correct API:

1. **Modify** `node_modules/expo-glass-effect/ios/GlassEffectModule.swift`:

   **Before:**
   ```swift
   Constant("isLiquidGlassAvailable") {
     #if compiler(>=6.2)
     if #available(iOS 26.0, tvOS 26.0, macOS 26.0, *) {
       // ... implementation
       return true
     }
     #endif
     return false
   }
   ```

   **After:**
   ```swift
   Constants {
     [
       "isLiquidGlassAvailable": {
         #if compiler(>=6.2)
         if #available(iOS 26.0, tvOS 26.0, macOS 26.0, *) {
           // ... implementation
           return true
         }
         #endif
         return false
       }()
     ]
   }
   ```

2. **Create a patch** using `patch-package`:
   ```bash
   npx patch-package expo-glass-effect
   ```

3. **Ensure** your `package.json` has the postinstall script:
   ```json
   {
     "scripts": {
       "postinstall": "patch-package"
     }
   }
   ```

### Solution 3: Remove the Module (If Not Essential)

If the glass effect isn't critical for your app, consider removing it:

```bash
npm uninstall expo-glass-effect
# or
yarn remove expo-glass-effect
```

Then remove any imports and usage from your codebase.

## Additional Context

### Related Issues

This error is separate from the earlier `mountChildComponentView` compilation errors that were fixed with `#if RCT_NEW_ARCH_ENABLED` guards. That fix addressed React Native Fabric architecture compatibility, while this issue is about ExpoModulesCore API compatibility.

### Build Environment

- **Expo SDK**: 52.0.0
- **React Native**: 0.76.9
- **expo-glass-effect**: 0.1.8
- **expo-modules-core**: (bundled with Expo SDK 52)

### Verification Steps

After applying a fix, verify the build succeeds:

```bash
# Clean build artifacts
rm -rf node_modules ios/Pods ios/build

# Reinstall dependencies
yarn install

# Reinstall CocoaPods
cd ios && pod install && cd ..

# Build
yarn ios
```

## SDK Version Compatibility

**Current Status:**
- You are on **Expo SDK 52.0.0** (latest stable release)
- `expo-glass-effect@0.1.8` is the latest stable version but is **incompatible** with SDK 52's ExpoModulesCore API

**SDK Upgrade Path:**
- **SDK 53**: Does not exist yet
- **SDK 55**: Available only as canary/pre-release versions (not recommended for production)
  - `expo-glass-effect@0.2.0-canary-*` versions require SDK 55 canary
  - These canary versions may have the fix, but using canary SDK versions is risky

**Recommendation:**
**You do NOT need to upgrade your SDK.** SDK 52 is the latest stable version. The issue is that `expo-glass-effect@0.1.8` needs to be updated to use the new `Constants()` API. Your options are:

1. **Patch the module** (recommended for now) - Use `patch-package` to fix the API usage
2. **Wait for stable release** - Wait for `expo-glass-effect@0.2.0` stable release that's compatible with SDK 52
3. **Use canary version** (not recommended) - Upgrade to SDK 55 canary + expo-glass-effect 0.2.0 canary

## References

- [Expo Modules Core API Documentation](https://github.com/expo/expo/tree/main/packages/expo-modules-core)
- [Expo Glass Effect GitHub Repository](https://github.com/expo/expo/tree/main/packages/expo-glass-effect)
- [Expo SDK 52 Release Notes](https://expo.dev/changelog/2024/12-19-sdk-52/)

## Notes

- The warnings about script build phases not specifying outputs are unrelated and don't cause build failures
- This is a module-specific issue, not a core Expo framework problem
- **SDK 52 is the latest stable** - upgrading SDK won't fix this issue
- Consider reporting this issue to the Expo team or using the patch solution until a stable fix is released

