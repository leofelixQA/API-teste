import { faker } from '@faker-js/faker';
let nome = faker.person.fullName()
let email = faker.internet.email()
let senha = faker.phone.number()
let token

beforeEach(() => {
    cy.geraToken("admin@biblioteca.com", "admin123").then(tkn => {
        token = tkn
    })
});
describe("GET - Teste de API - Gestão de usuarios", () => {
    it("Deve listar usuarios com sucesso", () => {
        cy.api({
            method: "GET",
            url: "users",
            headers: { "Authorization": token }
        }).should(response => {
            expect(response.status).to.equal(200)
            expect(response.body.users).to.be.an("array")
        })
    })
    it("Deve validar propriedades de um usuario", () => {
        cy.api({
            method: "GET",
            url: "users",
            headers: { "Authorization": token }
        }).should(response => {
            expect(response.status).to.equal(200)
            expect(response.body.users[0]).to.have.property("id")
            expect(response.body.users[0]).to.have.property("name")
            expect(response.body.users[0]).to.have.property("email")
        })
    })
    it('Deve listar um usuario buscando por ID', () => {
        cy.api({
            method: "GET",
            url: "users/2",
            headers: { "authorization": token }
        }).should(response => {
            expect(response.status).to.equal(200)
            expect(response.body).to.have.property("id")
            expect(response.body).to.have.property("name")
            expect(response.body).to.have.property("email")
        })
    });
    it('Deve listar um usuario usando parametros', () => {
        cy.api({
            method: "GET",
            url: "users",
            headers: { "authorization": token },
            qs: {
                page: 1,
                limit: 20,
                search: "Usuario"
            }
        }).should(response => {
            expect(response.status).to.equal(200)
        })
    });
})
describe("POST - Teste de API - Gestão de Usuarios", () => {
    it("Deve cadastrar um usuario com sucesso", () => {
        cy.api({
            method: "POST",
            url: "users",
            body: {
                "name": nome,
                "email": email,
                "password": "senha123"
            }
        }).should(response => {
            expect(response.status).to.equal(201)
            expect(response.body.message).to.equal("Usuário criado com sucesso.")
        })
    })
    it('Deve validar mensagem de erro ao cadastrar e-mail invalido', () => {
        cy.api({
            method: "POST",
            url: "users",
            body: {
                "name": "Maria Santos",
                "email": "mariaemail.com",
                "password": "senha123"
            },
            failOnStatusCode: false
        }).should(response => {
            expect(response.status).to.equal(400)
            expect(response.body.message).to.equal("Formato de email inválido.")
        })

    });
})
describe("PUT - Teste de API - Gestão de Usuarios", () => {
    it("Deve atualizar um usuário com sucesso", () => {
        cy.api({
            method: 'PUT',
            url: 'users/10',
            headers: { 'authorization': token },
            body: {
                "name": "Leonardo Lins Felix",
                "email": "leonardo.novo@email.com",
                "password": "novaSenha123"
            }
        }).should(response => {
            expect(response.status).to.equal(200)
            expect(response.body.message).to.equal("Usuário atualizado com sucesso.")
        })
    })
    it("Deve atualizar um usuário com sucesso - De forma dinâmica", () => {
       let emailJS = `leofelix${Date.now()}@gmail.com`
        cy.cadastrarUsuario(nome, emailJS, senha).then(userId => {
            cy.api({
                method: 'PUT',
                url: 'users/' + userId,
                headers: { 'authorization': token },
                body: {
                    "name": "Leonardo Lins",
                    "email": emailJS,
                    "password": senha
                }
            }).should(response => {
                expect(response.status).to.equal(200)
                expect(response.body.message).to.equal("Usuário atualizado com sucesso.")
            })
        })
    })
})
describe("DELETE - Teste de API - Gestão de Usuarios",() =>{
    it.skip("Deve excluir um usuario com sucesso",()=>{
        cy.api({
           method:"DELETE",
           url:"users/50",
           headers:{"Authorization": token}  
        })
    })
    it('Deve excluir um usuario - De forma dinâmica', () => {
        cy.cadastrarUsuario("leonardo lins f",'emailparaexcluir@email.com',"senha1234").then(userDelete =>{
            cy.api({
                method:"DELETE",
                url:`users/${userDelete}`,
                headers:{"Authorization": token}
            })
        }).should(response =>{
            expect(response.status).to.equal(200)
            expect(response.body.message).to.equal("Usuário removido com sucesso.")
        })
    });
})