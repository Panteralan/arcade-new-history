namespace historia {
    let stateStack: ConversationState[];

    enum State {
        Idle,
        Running,
        Cancelled
    }

    class ConversationState {
        state: State;
        lastAnswer: string;
        registeredMenuHandler: boolean;
        currentTask: historia.Task;
        soundEnabled: boolean;
        cutsceneQueue: (() => void)[];

        constructor() {
            this.state = State.Idle;
            this.soundEnabled = true;
            this.cutsceneQueue = [];
        }

        showMenu(choices: string[]) {
            if (this.state === State.Cancelled) return;
            if (!this.registeredMenuHandler) {
                this.registeredMenuHandler = true;
                historia.menu.onMenuOptionSelected((option: string, index: number) => {
                    this.lastAnswer = option;
                    historia.menu.closeMenu();
                });
            }

            let arrows = img`
                1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1
                1 1 1 1 1 1 1 1 1 6 6 6 6 6 6 6 1
                1 1 1 1 6 1 1 1 1 6 6 6 6 6 6 6 1
                1 1 1 1 6 1 1 1 1 1 6 6 6 6 6 1 1
                1 1 1 6 6 6 1 1 1 1 6 6 6 6 6 1 1
                1 1 1 6 6 6 1 1 1 1 1 6 6 6 1 1 1
                1 1 6 6 6 6 6 1 1 1 1 6 6 6 1 1 1
                1 1 6 6 6 6 6 1 1 1 1 1 6 1 1 1 1
                1 6 6 6 6 6 6 6 1 1 1 1 6 1 1 1 1
                1 6 6 6 6 6 6 6 1 1 1 1 1 1 1 1 1
                1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1
            `
            let abutton = img`
                1 1 1 1 1 1 1 1 1 1 1
                1 1 1 6 6 6 6 6 1 1 1
                1 1 6 6 6 6 6 6 6 1 1
                1 6 6 6 6 1 6 6 6 6 1
                1 6 6 6 1 6 1 6 6 6 1
                1 6 6 6 1 1 1 6 6 6 1
                1 6 6 6 1 6 1 6 6 6 1
                1 6 6 6 1 6 1 6 6 6 1
                1 1 6 6 6 6 6 6 6 1 1
                1 1 1 6 6 6 6 6 1 1 1
                1 1 1 1 1 1 1 1 1 1 1
            `

            const arrowText = new historia.TextSprite(historia.TEXT_Z + 1);
            arrowText.setText("ELEGIR");
            arrowText.setColor(15);
            arrowText.top = screen.height - (arrows.height >> 1) - (arrowText.getHeight() >> 1);

            const buttonText = new historia.TextSprite(historia.TEXT_Z + 1);
            buttonText.setText("OK");
            buttonText.setColor(15);
            buttonText.top = screen.height - (arrows.height >> 1) - (buttonText.getHeight() >> 1);

            const arrowIcon = new historia.IconSprite(historia.TEXT_Z + 1);
            arrowIcon.top = screen.height - arrows.height;
            arrowIcon.setIcon(arrows);

            const buttonIcon = new historia.IconSprite(historia.TEXT_Z + 1);
            buttonIcon.top = screen.height - abutton.height;
            buttonIcon.setIcon(abutton);

            const totalWidth = arrowText.getWidth() + buttonText.getWidth() + arrows.width + abutton.width + 4;

            arrowIcon.left = (screen.width >> 1) - (totalWidth >> 1);
            arrowText.left = arrowIcon.left + arrows.width + 1
            buttonIcon.left = arrowText.left + arrowText.getWidth() + 2;
            buttonText.left = buttonIcon.left + abutton.width + 1;

            const backdrop = new historia.RectangleSprite(historia.TEXT_Z);
            backdrop.setDimensions(156, arrows.height);
            backdrop.top = screen.height - backdrop.height;
            backdrop.left = (screen.width >> 1) - (backdrop.width >> 1);

            historia.menu.showMenu(choices, historia.menu.MenuStyle.List, historia.menu.MenuLocation.BottomHalf);
            pauseUntil(() => !historia.menu.isMenuOpen());

            buttonText.destroy();
            arrowIcon.destroy();
            arrowText.destroy();
            buttonIcon.destroy();
            backdrop.destroy();
        }

        cancel() {
            if (historia.menu.isMenuOpen()) {
                historia.menu.closeMenu();
            }
            if (this.currentTask && this.currentTask.cancel) {
                this.currentTask.cancel();
                this.currentTask = null;
            }
            if (this.state === State.Running) {
                this.state = State.Cancelled;
            }
        }
    }

    /**
     * Starts a cutscene that runs in the background. There can only
     * be one cutscene active at a time, so calling this multiple times
     * will cause the cutscenes to queue up.
     *
     * @param callback The code to run inside the cutscene
     */
    export function startCutscene(callback: () => void) {
        _currentCutscene().cutsceneQueue.push(callback);
        if (_currentCutscene().state === State.Idle) {
            _currentCutscene().state = State.Running
            control.runInParallel(() => {
                while (_currentCutscene().cutsceneQueue.length) {
                    _currentCutscene().state = State.Running
                    _currentCutscene().cutsceneQueue.shift()();
                    pause(1)
                }
                _currentCutscene().state = State.Idle;
            });
        }
    }

    export function startConveration(callback: () => void) {
        startCutscene(callback);
    }

    /**
     * Prints text out to the bottom half of the screen, one character at a time.
     * The text is printed on top of white background and this block will pause
     * until the printing is complete.
     *
     * @param text The text to print
     * @param label An optional label to display above the text
     */
    export function printCharacterText(text: string, label?: string) {
        if (_currentCutscene().state === State.Cancelled) {
            return;
        }
        const task = printDialog(text, 80, 90, 50, 150);

        if (label) {
            const padding = 1;
            const labelText = new historia.TextSprite(historia.TEXT_Z + 2);
            labelText.setText(label);
            labelText.top = 65 - labelText.getHeight();
            labelText.attachToTask(task);
            labelText.left = 3;

            const labelBackdrop = new historia.RectangleSprite(historia.TEXT_Z + 1);
            labelBackdrop.setDimensions(labelText.getWidth() + (padding << 1), labelText.getHeight() + (padding << 1));
            labelBackdrop.setColor(6);
            labelBackdrop.left = labelText.left - padding;
            labelBackdrop.top = 65 - labelText.getHeight() - padding;
            labelBackdrop.attachToTask(task);
        }

        _currentCutscene().currentTask = task;
        _pauseUntilTaskIsComplete(task);
    }

    /**
     * Shows a menu of choices for the player to make and pauses until the player
     * makes a choice. The menu shown to the player uses the up, down, and A buttons,
     * so make sure you ignore those button presses while the menu is open.
     *
     *
     * @param choice1 A choice to appear in the list of player choices
     * @param choice2 A choice to appear in the list of player choices
     * @param choice3 A choice to appear in the list of player choices
     * @param choice4 A choice to appear in the list of player choices
     * @param choice5 A choice to appear in the list of player choices
     */
    export function showPlayerChoices(choice1: string, choice2: string, choice3?: string, choice4?: string, choice5?: string) {
        const choices = [choice1];
        if (choice2) choices.push(choice2);
        if (choice3) choices.push(choice3);
        if (choice4) choices.push(choice4);

        _currentCutscene().showMenu(choices);
    }

    /**
     * Checks the last choice made by the player in a menu created by "show player choices".
     *
     * @param choice The text to check against the last choice made
     * @returns True if the choice matches the last answer and false otherwise
     */
    export function checkLastAnswer(choice: string): boolean {
        return _currentCutscene().lastAnswer === choice;
    }

    export function cancelCurrentConversation() {
        cancelCurrentCutscene();
    }

    /**
     * Gets the text of the last choice made by the player in a menu created
     * by "show player choices".
     *
     * @returns True if the menu is open and false otherwise
     */
    export function getLastAnswer(): string {
        return _currentCutscene().lastAnswer;
    }

    /**
     * Checks if the menu created by "show player choices" is still open.
     *
     * @returns True if the menu is open and false otherwise
     */
    export function isMenuOpen(): boolean {
        return historia.menu.isMenuOpen();
    }

    /**
     * Cancels the currently active cutscene.
     */
    export function cancelCurrentCutscene() {
        _currentCutscene().cancel();
    }

    /**
     * Cancels the currently active cutscene as well as any pending
     * cutscenes that haven't started yet.
     */
    export function cancelAllCutscenes() {
        _currentCutscene().cutsceneQueue = [];
        cancelCurrentCutscene();
    }

    function printDialog(text: string, x: number, y: number, height: number, width: number, foreground = 15, background = 1, speed?: historia.TextSpeed) {
        const font = image.getFontForText(text);
        const script = historia._formatText(text, speed === undefined ? historia.TextSpeed.Normal : speed, Math.idiv(width - 8, font.charWidth), Math.idiv(height - 8, font.charHeight));
        script.setColors(foreground, 0);

        const left = x - (width >> 1);
        const top = y - (height >> 1)

        const bubble = new historia.Bubble(historia.TEXT_Z, true);
        bubble.setAlign(left, top);
        bubble.foregroundColor = script.foregroundColor;
        bubble.backgroundColor = script.backgroundColor;
        bubble.pagePauseLength = script.pagePauseMillis;
        bubble.startMessage(script.pages);

        const backdrop = new historia.RectangleSprite(historia.TEXT_Z - 1);
        backdrop.setColor(background);
        backdrop.setDimensions(width, height);
        backdrop.left = left;
        backdrop.top = top;
        backdrop.attachToTask(bubble);

        return bubble;
    }

    export function _pauseUntilTaskIsComplete(task: historia.Task) {
        const state = _currentCutscene();
        pauseUntil(() => task.isDone() || state.state === State.Cancelled);
    }

    // --- ayudantes usados por los bloques en español (historia.ts) ---
    export function _comenzarEscena() {
        const st = _currentCutscene();
        st.state = State.Running;
        st.currentTask = null;
    }
    export function _terminarEscena() {
        const st = _currentCutscene();
        st.state = State.Idle;
        st.currentTask = null;
    }
    export function _cancelarEscena() {
        _currentCutscene().cancel();
    }
    export function _escenaCancelada(): boolean {
        return _currentCutscene().state === State.Cancelled;
    }
    export function _escenaCorriendo(): boolean {
        return _currentCutscene().state === State.Running;
    }
    export function _tareaActual(): historia.Task {
        return _currentCutscene().currentTask;
    }
    export function _fijarTareaActual(t: historia.Task) {
        _currentCutscene().currentTask = t;
    }
    export function _mostrarMenu(opciones: string[]) {
        _currentCutscene().showMenu(opciones);
    }
    export function _ultimaRespuesta(): string {
        return _currentCutscene().lastAnswer;
    }

    export function _currentCutscene() {
        if (!stateStack) {
            stateStack = [];

            game.addScenePushHandler(() => {
                stateStack.push(new ConversationState());
            });

            game.addScenePopHandler(() => {
                if (stateStack.length) {
                    stateStack[stateStack.length - 1].cancel();
                    stateStack.pop();
                }
            });
        }
        if (!stateStack.length) {
            stateStack.push(new ConversationState());
        }
        return stateStack[stateStack.length - 1];
    }
}