namespace historia {
    export enum TextSpeed {
        VerySlow = 4,
        Slow = 8,
        Normal = 12,
        Fast = 16,
        VeryFast = 20
    }

    export let _defaultPagePauseLength = 1000;
    export let _defaultFinalPagePauseLength = 1000;

    export class Script {
        pages: MessagePage[];
        foregroundColor: number;
        backgroundColor: number;
        pagePauseMillis: number;
        finalPagePauseLength: number;
        relativeToCamera: boolean;

        constructor(pages?: MessagePage[]) {
            this.pages = pages || [];
            this.foregroundColor = 0xf;
            this.backgroundColor = 0x1;
            this.pagePauseMillis = _defaultPagePauseLength;
            this.finalPagePauseLength = _defaultFinalPagePauseLength;
            this.relativeToCamera = false;
        }

        addLineToCurrentPage(text: string, speed: TextSpeed) {
            if (!this.pages.length) {
                this.pages.push(new MessagePage([]));
            }
            this.pages[this.pages.length - 1].lines.push(line(text, speed));
        }

        newPage() {
            this.pages.push(new MessagePage([]));
        }

        setColors(foreground: number, background: number) {
            this.foregroundColor = foreground;
            this.backgroundColor = background;
        }

        setPagePauseLength(pauseMillis: number) {
            this.pagePauseMillis = pauseMillis;
        }

        setRelativeToCamera(relativeToCamera: boolean) {
            this.relativeToCamera = relativeToCamera;
        }
    }

    export function createEmptyScript(): Script {
        const script = new Script();
        return script;
    }

    
    export function createScript(text: string, foreground: number, background: number): Script {
        const script = new Script();
        
        if (text) {
            script.addLineToCurrentPage(text, TextSpeed.Normal);
        }

        script.setColors(foreground, background);
        return script;
    }

    export function printScript(script: Script, x: number, y: number, z: number, align = false, relativeToCamera = false) {
        const b = new Bubble(z, relativeToCamera || script.relativeToCamera);

        if (align) {
            b.setAlign(x, y);
        }
        else {
            b.setAnchor(x, y);
        }

        startScript(script, b);
    }

    export function spriteSayScript(sprite: Sprite, script: Script) {
        const b = new Bubble();
        b.setAnchorSprite(sprite);
        b.z = sprite.z;

        startScript(script, b);
    }

    function startScript(script: Script, bubble: Bubble) {
        bubble.foregroundColor = script.foregroundColor;
        bubble.backgroundColor = script.backgroundColor;
        bubble.pagePauseLength = script.pagePauseMillis;
        bubble.finalPagePauseLength = script.finalPagePauseLength;
        bubble.startMessage(script.pages);

        _trackTask(bubble);
        if (!_isInQueueStoryPart()) {
            _currentCutscene().currentTask = bubble;
            _pauseUntilTaskIsComplete(bubble);
        }
    }
}