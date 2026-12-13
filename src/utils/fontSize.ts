let currClientWidth;
let fontValue: any;
let originWidth: any;
originWidth = 414;

function resize() {
    currClientWidth = document.documentElement.clientWidth;
    if (currClientWidth < 320) {
        currClientWidth = 320;
    }
    if (currClientWidth > 414) {
        currClientWidth = 414;
    }
    fontValue = (currClientWidth / originWidth) * 10;
    document.documentElement.style.fontSize = fontValue + 'px';
}

(window as any).px2rem = function (px: number) {
    return px / (16 * fontValue / 100);
};

export default () => {
    resize();
    window.addEventListener('resize', resize, false);
};
