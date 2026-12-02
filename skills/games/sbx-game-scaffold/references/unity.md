# Unity

Unity projects are best created by the editor or the Unity CLI, not by hand-writing `ProjectSettings/*.asset` files. **If Unity-specific skills are available in this session (e.g., `unity:new-unity-project`, `unity:unity-cli`, `unity:unity-package-management`), use them for project creation and package installs**, then apply the conventions below. Use the current Unity LTS / Unity 6 release the developer has installed (check with the Unity Hub CLI or `unity-cli`).

## Layout (under `Assets/`)

```
Assets/
  _Game/
    Data/
      Balance.json                 # GDD §5/§7/§9 [MVP] parameters (or ScriptableObjects, see below)
    Scripts/
      Core/                        # pure C# (no UnityEngine) — Game.Core.asmdef; config classes + loader live here
      Runtime/                     # MonoBehaviours, scene logic — Game.Runtime.asmdef referencing Core
        Input/                     # wrapper over the Input System actions
    Scenes/
      Boot.unity  MainMenu.unity  Game.unity  GameOver.unity   (pause as an overlay in Game)
    Input/
      GameControls.inputactions    # one action per GDD §6 Action ID
    Art/  Audio/  Prefabs/  UI/
  Tests/
    EditMode/                      # tests for Core (asmdef with UnityEngine.TestRunner refs)
```

## Specifics

- **Input:** Input System package, with Player Settings › Active Input Handling set to "Input System Package (New)" (or "Both"); this needs an editor restart, and without it actions silently never fire. Unity 6 ships a project-wide actions asset (`InputSystem.actions`): use it, or a dedicated `GameControls.inputactions` — pick one and state it in the project guide. One action map `Gameplay` with an action per GDD §6 Action ID (same names), bindings for keyboard/gamepad/touch as listed. Generate the C# class from the `.inputactions` asset. Gameplay code reads actions, never `Keyboard.current`.
- **Config:** JSON in `Data/` read via `TextAsset` / `JsonUtility` into `[Serializable]` typed classes (one per config section — `JsonUtility` can't read dictionaries or top-level arrays; use `com.unity.nuget.newtonsoft-json` if you need them), or ScriptableObjects whose field names match the GDD parameter names — pick one and state it in the project guide. Validate missing values at boot.
- **Assembly definitions:**
  - `Game.Core`: `"noEngineReferences": true`, so logic stays portable and tests run fast.
  - `Game.Runtime`: references `Game.Core` and `Unity.InputSystem`.
  - `Game.Tests.EditMode`: references `Game.Core`, `UnityEngine.TestRunner`, `UnityEditor.TestRunner`; `"overrideReferences": true` with `"precompiledReferences": ["nunit.framework.dll"]`; `"includePlatforms": ["Editor"]`; `"defineConstraints": ["UNITY_INCLUDE_TESTS"]`.
- **Display:** reference resolution from GDD §1 (Canvas Scaler + camera); for pixel art, the Pixel Perfect Camera (see the `unity:2d-pixel-perfect` skill if available). Fixed timestep from the GDD in Project Settings › Time › Fixed Timestep.
- **Scenes in Build Settings** in the GDD §4.2 order, Boot first.
- **.gitignore:** GitHub's standard Unity.gitignore (case-insensitive patterns such as `/[Ll]ibrary/`, `/[Tt]emp/`, `/[Oo]bj/`, `/[Bb]uild/`, `/[Bb]uilds/`, `/[Ll]ogs/`, `/[Uu]ser[Ss]ettings/`, plus `*.csproj`, `*.sln`, `.vs/`, `.idea/`). Consider `.gitattributes` with Git LFS for large binaries.

## Verify

With the Unity CLI/editor available: compile with `Unity -batchmode -projectPath . -quit -logFile -`, then run EditMode tests as a separate command without `-quit` (it exits on its own, and `-quit` can abort the run): `Unity -batchmode -projectPath . -runTests -testPlatform EditMode -testResults results.xml -logFile -`. Check the log and `results.xml` for errors. If Unity isn't installed or can't run here, say so, give the commands, and list the steps the developer must do in the editor (e.g., generating the Input Actions C# class).
