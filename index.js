'use strict'

document.addEventListener('DOMContentLoaded', () => {
    const colorForm = document.getElementById('colorForm');

    if(colorForm) colorForm.addEventListener('submit', saveColor);

    renderColors();
});


const saveColor = (e) => {
    e.preventDefault();

    const colorName = document.getElementById('colorName');
    const colorType = document.getElementById('colorType');
    const colorCode = document.getElementById('colorCode');

    const nameError = document.getElementById('nameError');
    const codeError = document.getElementById('codeError');

    nameError.textContent = '';
    codeError.textContent = '';

    colorName.classList.remove('invalid');
    colorCode.classList.remove('invalid');

    const name = colorName.value.trim();
    const type = colorType.value;
    const code = colorCode.value.trim();
    let valid = true;
    const nameRegExp = /^[A-Za-z]+$/;

    if(name === ''){
        nameError.textContent = 'Color name is required';
        colorName.classList.add('invalid');
        valid = false;
    }
    else if(!nameRegExp.test(name)){
        nameError.textContent = 'Color can only contain letters';
        colorName.classList.add('invalid');
        valid = false;
    }

    const colors = getColors();

    if(colors.some(color => color.name.toLowerCase() === name.toLowerCase())){
        nameError.textContent = 'Color with this name already exists';
        colorName.classList.add('invalid');
        valid = false;
    }

    if(code === ''){
        codeError.textContent = 'Color code is required';
        colorCode.classList.add('invalid');
        valid = false;
    }
    else if(type === 'RGB' && !validateRGB(code)){
        codeError.textContent = 'RGB code must match the pattern [0-255], [0-255], [0-255]';
        colorCode.classList.add('invalid');
        valid = false;
    }
    else if(type === 'RGBA' && !validateRGBA(code)){
        codeError.textContent = 'RGBA code must match the pattern [0-255], [0-255], [0-255], [0-1]';
        colorCode.classList.add('invalid');
        valid = false;
    }
    else if(type === 'HEX' && !/^#[0-9A-Fa-f]{6}$/.test(code)){
        codeError.textContent = 'HEX code must match the pattern # + 6 characters from 0 to 9 or A to F';
        colorCode.classList.add('invalid');
        valid = false;
    }

    if(!valid) return;

    colors.push({
        name: name,
        type: type,
        code: code
    });

    saveColors(colors);
    colorForm.reset();
    renderColors();
};


const validateRGB = (code) => {
    const values = code.split(',');

    if(values.length !== 3) return false;

    for(const value of values){
        const number = value.trim();

        if(!/^\d+$/.test(number) || Number(number) < 0 || Number(number) > 255){
            return false;
        }
    }
    return true;
};


const validateRGBA = (code) => {
    const values = code.split(',');

    if(values.length !== 4) return false;

    for(let i = 0; i < 3; i++){
        const number = values[i].trim();

        if(!/^\d+$/.test(number) || Number(number) < 0 || Number(number) > 255){
            return false;
        }
    }
    const alpha = values[3].trim();

    if(!/^(0|1|0\.\d+)$/.test(alpha)){
        return false;
    }
    return true;
};


const renderColors = () => {
    const colorsContainer = document.getElementById('colorsContainer');

    const colors = getColors();

    colorsContainer.innerHTML = '';

    for(const color of colors){
        const colorCard = document.createElement('div');
        const colorInfo = document.createElement('div');

        const colorName = document.createElement('div');
        const colorType = document.createElement('div');
        const colorCode = document.createElement('div');

        colorCard.className = 'colorCard';
        colorInfo.className = 'colorInfo';

        colorName.className = 'colorName';
        colorType.className = 'colorType';
        colorCode.className = 'colorCode';

        colorName.textContent = color.name;
        colorType.textContent = color.type;
        colorCode.textContent = color.code;

        if(color.type === 'RGB'){
            colorCard.style.backgroundColor = `rgb(${color.code})`;
        }
        else if(color.type === 'RGBA'){
            colorCard.style.backgroundColor = `rgba(${color.code})`;
        }
        else{
            colorCard.style.backgroundColor = color.code;
        }

        colorInfo.append(colorName, colorType, colorCode);
        colorCard.append(colorInfo);

        colorsContainer.append(colorCard);
    }
};


const getColors = () => {
    const cookie = document.cookie
        .split('; ')
        .find(row => row.startsWith('colors='));

    if(!cookie){
        const colors = [
            {
                name: 'yellowgreen',
                type: 'RGB',
                code: '154, 205, 50'
            },
            {
                name: 'darkcyan',
                type: 'RGBA',
                code: '0, 139, 139, 1'
            },
            {
                name: 'orangered',
                type: 'HEX',
                code: '#FF4500'
            }
        ];
        saveColors(colors);
        return colors;
    }
    return JSON.parse(decodeURIComponent(cookie.split('=')[1]));
};


const saveColors = (colors) => {
    const expires = new Date();

    expires.setFullYear(expires.getFullYear() + 1);

    document.cookie =
        `colors=${encodeURIComponent(JSON.stringify(colors))}; expires=${expires.toUTCString()}; path=/`;
};